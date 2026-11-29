import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const visitor = z.string().regex(/^[a-f0-9]{48}$/);
const HANDOFF = "[[HANDOFF]]";

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

async function ownedThread(visitorKey: string, id: string) {
  const db = await admin();
  const { data } = await db.from("support_threads").select("*").eq("id", id).eq("visitor_key", visitorKey).maybeSingle();
  if (!data) throw new Error("Conversation not found");
  return data;
}

const strip = <T extends { visitor_key?: string }>(t: T) => {
  const { visitor_key: _v, ...rest } = t;
  return rest;
};

export const listThreads = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ visitorKey: visitor }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: rows } = await db
      .from("support_threads")
      .select("id, title, status, updated_at")
      .eq("visitor_key", data.visitorKey)
      .order("updated_at", { ascending: false })
      .limit(30);
    return rows ?? [];
  });

export const createThread = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ visitorKey: visitor }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { count } = await db.from("support_threads").select("id", { count: "exact", head: true }).eq("visitor_key", data.visitorKey);
    if ((count ?? 0) >= 30) throw new Error("Too many conversations. Please continue an existing one.");
    const { data: t, error } = await db.from("support_threads").insert({ visitor_key: data.visitorKey }).select("id").single();
    if (error || !t) throw new Error("Could not start a conversation");
    return t;
  });

export const getThread = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ visitorKey: visitor, id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const t = await ownedThread(data.visitorKey, data.id);
    const db = await admin();
    const { data: msgs } = await db.from("support_messages").select("id, role, content, created_at").eq("thread_id", t.id).order("created_at");
    return { thread: strip(t), messages: msgs ?? [] };
  });

export const sendSupportMessage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        visitorKey: visitor,
        id: z.string().uuid(),
        text: z.string().trim().min(1).max(1000),
        order: z.object({ number: z.string().trim().max(40), code: z.string().trim().min(6).max(40) }).nullable().default(null),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const t = await ownedThread(data.visitorKey, data.id);
    const db = await admin();
    const { data: history } = await db.from("support_messages").select("role, content").eq("thread_id", t.id).order("created_at");
    if ((history?.length ?? 0) >= 60) throw new Error("This conversation is full. Please start a new one.");

    // Order data only when the shopper proves ownership with number + private access code.
    let orderInfo = "The shopper has not verified an order in this conversation.";
    let orderNumber = t.order_number;
    if (data.order) {
      const { data: o } = await db
        .from("orders")
        .select("order_number, status, fulfilment_status, total_paise, created_at, paid_at, city, order_items(product_name, size_label, quantity)")
        .eq("order_number", data.order.number.toUpperCase())
        .eq("access_code", data.order.code.toUpperCase())
        .maybeSingle();
      if (o) {
        orderNumber = o.order_number;
        orderInfo = `Verified order: ${JSON.stringify({ ...o, total_rupees: o.total_paise / 100 })}. Payment status values: pending/paid/failed/cancelled. Delivery status is fulfilment_status.`;
      } else orderInfo = "The shopper tried to verify an order but the order number and access code did not match. Ask them to re-check.";
    }

    const { data: products } = await db.from("products").select("name, family, short_description, top_notes, heart_notes, base_notes, product_variants(size_label, price_paise, stock)").eq("active", true).order("sort_order");
    const { data: settings } = await db.from("store_settings").select("shipping_fee_paise, free_shipping_over_paise, tax_percent").eq("id", 1).single();
    const { HELP_DOCS } = await import("./help-docs");

    await db.from("support_messages").insert({ thread_id: t.id, role: "user", content: data.text });

    const instructions = `You are the Ittrafa fragrance concierge: warm, brief, elegant. Answer ONLY from the help docs, catalog and verified order data below. Never invent policies, delivery dates, discounts or order details. Never reveal other customers' data. If the shopper asks about an order without verifying, ask them to enter their order number and access code using the "Link order" button.
If you are not sure, the answer isn't in the data, or the shopper wants a person, reply briefly that you'll pass this to the team and end your reply with exactly ${HANDOFF}.
${HELP_DOCS}
# Catalog (prices in paise; divide by 100 for ₹)
${JSON.stringify(products ?? [])}
# Shipping/tax settings (paise)
${JSON.stringify(settings ?? {})}
# Order
${orderInfo}`;

    let reply = "";
    try {
      const { generateResponse } = await import("@lovable.dev/ai-gateway");
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions,
        input: [...(history ?? []), { role: "user", content: data.text }].map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      });
      const r = res as unknown as { output_text?: string; output?: { type: string; content?: { type: string; text?: string }[] }[] };
      reply =
        r.output_text ??
        (r.output ?? []).flatMap((o) => (o.type === "message" ? o.content ?? [] : [])).filter((c) => c.type === "output_text").map((c) => c.text ?? "").join("");
    } catch (e) {
      console.error("support chat AI error", e);
      reply = `Sorry, I couldn't answer just now. I'll pass this to our team. ${HANDOFF}`;
    }
    if (!reply.trim()) reply = `I'm not sure about that one — let me pass it to our team. ${HANDOFF}`;

    const handoff = reply.includes(HANDOFF);
    const content = reply.replaceAll(HANDOFF, "").trim();
    await db.from("support_messages").insert({ thread_id: t.id, role: "assistant", content });
    await db
      .from("support_threads")
      .update({
        updated_at: new Date().toISOString(),
        order_number: orderNumber,
        title: t.title === "New conversation" ? data.text.slice(0, 60) : t.title,
        status: handoff && t.status === "open" ? "needs_human" : t.status,
      })
      .eq("id", t.id);
    return { content, handoff };
  });

export const requestHuman = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ visitorKey: visitor, id: z.string().uuid(), email: z.string().trim().email().max(200), note: z.string().trim().max(500).default("") }).parse(d),
  )
  .handler(async ({ data }) => {
    const t = await ownedThread(data.visitorKey, data.id);
    const db = await admin();
    const { error } = await db
      .from("support_threads")
      .update({ status: "handed_off", handoff_email: data.email, handoff_note: data.note, updated_at: new Date().toISOString() })
      .eq("id", t.id);
    if (error) throw new Error("Could not save your details");
    return { ok: true };
  });
