import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { computeTotals } from "./pricing";
import { COMBOS, COMBO_TYPES, acceptsComboVariant, comboPrice, singleBottlePricing } from "./offers";

export const getCartOffer = createServerFn({ method: "POST" }).handler(async () => {
  const { startCartOffer } = await import("./cart-offer.server");
  return startCartOffer();
});

const checkoutSchema = z
  .object({
    customer: z.object({
      full_name: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"),
      address_line1: z.string().trim().min(3).max(200),
      address_line2: z.string().trim().max(200).default(""),
      city: z.string().trim().min(2).max(80),
      state: z.string().trim().min(2).max(80),
      pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
    }),
    items: z
      .array(z.object({
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(10),
        regular30ml: z.literal(true).optional(),
      }))
      .max(20)
      .default([]),
    combos: z
      .array(
        z.object({
          type: z.enum(COMBO_TYPES),
          variantIds: z.array(z.string().uuid()).min(1).max(5),
          quantity: z.number().int().min(1).max(10),
        }),
      )
      .max(10)
      .default([]),
  })
  .refine((d) => d.items.length + d.combos.length > 0, "Cart is empty");

// Creates a pending order with prices taken from the database, then a Razorpay order.
export const createCheckout = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => checkoutSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { razorpayKeys, createRazorpayOrder } = await import("./razorpay.server");
    const keys = razorpayKeys();
    if (!keys) return { ok: false as const, error: "Online payments are not set up yet. Please try again later." };

    const { customerId } = await import('./customer.server');
    const owner = await customerId(true);
    const ids = [...data.items.map((i) => i.variantId), ...data.combos.flatMap((c) => c.variantIds)];
    const { data: variants, error } = await supabaseAdmin
      .from("product_variants")
      .select("id, product_id, size_label, price_paise, stock, products!inner(name, active, slug)")
      .in("id", ids);
    if (error) throw new Error(error.message);

    // Total quantity needed per variant (regular + combo) for the stock check.
    const need = new Map<string, number>();
    data.items.forEach((i) => need.set(i.variantId, (need.get(i.variantId) ?? 0) + i.quantity));
    data.combos.forEach((c) => c.variantIds.forEach((id) => need.set(id, (need.get(id) ?? 0) + c.quantity)));
    for (const [id, q] of need) {
      const v = variants?.find((x) => x.id === id);
      if (!v || !v.products.active) return { ok: false as const, error: "An item in your cart is no longer available." };
      if (v.stock < q)
        return {
          ok: false as const,
          error: v.stock === 0 ? `${v.products.name} (${v.size_label}) is out of stock.` : `Only ${v.stock} left of ${v.products.name} (${v.size_label}).`,
        };
    }

    type V = NonNullable<typeof variants>[number];
    const lines: { v: V; quantity: number; unit: number; label?: string }[] = [];
    let requiresCartOffer = false;
    for (const { variantId, quantity, regular30ml } of data.items) {
      const v = variants!.find((x) => x.id === variantId)!;
      const pricing = singleBottlePricing(v.size_label, v.products.slug, v.price_paise, regular30ml);
      if (!pricing) return { ok: false as const, error: "That bottle is unavailable as a single fragrance." };
      requiresCartOffer ||= pricing.cartOffer;
      lines.push({ v, quantity, unit: pricing.unitPrice });
    }
    if (requiresCartOffer) {
      const { hasActiveCartOffer } = await import("./cart-offer.server");
      if (!(await hasActiveCartOffer())) {
        return { ok: false as const, error: "The 30 ml cart offer has expired. Remove the offer items to check out." };
      }
    }
    for (const c of data.combos) {
      const vs = c.variantIds.map((id) => variants!.find((x) => x.id === id)!);
      if (new Set(vs.map((v) => v.product_id)).size !== vs.length)
        return { ok: false as const, error: "Each fragrance in a combo must be different." };
      if (!vs.every((v) => acceptsComboVariant(c.type, v.size_label, v.products.slug))) {
        return { ok: false as const, error: "That combo contains an ineligible fragrance or bottle size." };
      }
      const price = comboPrice(c.type, vs.map((v) => v.price_paise));
      if (price === null) return { ok: false as const, error: "That combo selection isn't valid." };
      // Split the combo price across its bottles so line items add up exactly.
      const each = Math.floor(price / vs.length);
      vs.forEach((v, idx) =>
        lines.push({ v, quantity: c.quantity, unit: idx === 0 ? price - each * (vs.length - 1) : each, label: COMBOS[c.type].title }),
      );
    }

    const { data: settings } = await supabaseAdmin.from("store_settings").select("*").eq("id", 1).single();
    const totals = computeTotals(
      lines.map((l) => ({ unitPrice: l.unit, quantity: l.quantity })),
      settings ?? { shipping_fee_paise: 0, free_shipping_over_paise: 0, tax_percent: 0 },
    );

    const { data: order, error: oErr } = await supabaseAdmin
      .from("orders")
      .insert({
        ...data.customer,
        customer_id: owner,
        subtotal_paise: totals.subtotal,
        shipping_paise: totals.shipping,
        tax_paise: totals.tax,
        total_paise: totals.total,
      })
      .select("id, order_number, access_code")
      .single();
    if (oErr || !order) throw new Error(oErr?.message ?? "Could not create order");

    const { error: itemError } = await supabaseAdmin.from("order_items").insert(
      lines.map((l) => ({
        order_id: order.id,
        variant_id: l.v.id,
        product_name: l.label ? `${l.v.products.name} (${l.label})` : l.v.products.name,
        size_label: l.v.size_label,
        unit_price_paise: l.unit,
        quantity: l.quantity,
      })),
    );

    if (itemError) throw new Error("Unable to save order items.");
    try {
      const rzpOrderId = await createRazorpayOrder(totals.total, order.order_number);
      await supabaseAdmin.from("orders").update({ razorpay_order_id: rzpOrderId }).eq("id", order.id);
      return {
        ok: true as const,
        keyId: keys.keyId,
        razorpayOrderId: rzpOrderId,
        amount: totals.total,
        orderNumber: order.order_number,
        accessCode: order.access_code,
      };
    } catch (e) {
      await supabaseAdmin.from("orders").update({ status: "failed", failure_reason: "Payment could not be started" }).eq("id", order.id);
      return { ok: false as const, error: e instanceof Error ? e.message : "Could not start payment." };
    }
  });

// Called by the browser after Razorpay reports success; the signature proves it.
export const verifyPayment = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        razorpay_order_id: z.string().max(100),
        razorpay_payment_id: z.string().max(100),
        razorpay_signature: z.string().max(200),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { razorpayKeys, hmacSha256Hex, safeEqual } = await import("./razorpay.server");
    const keys = razorpayKeys();
    if (!keys) return { ok: false };
    const expected = await hmacSha256Hex(keys.keySecret, `${data.razorpay_order_id}|${data.razorpay_payment_id}`);
    if (!safeEqual(expected, data.razorpay_signature)) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("mark_order_paid", {
      _razorpay_order_id: data.razorpay_order_id,
      _payment_id: data.razorpay_payment_id,
    });
    return { ok: !error };
  });

// Records a failed or cancelled attempt so the customer can retry.
export const reportPaymentIssue = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        razorpay_order_id: z.string().max(100),
        kind: z.enum(["failed", "cancelled"]),
        reason: z.string().max(300).default(""),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin
      .from("orders")
      .update({ status: data.kind, failure_reason: data.reason })
      .eq("razorpay_order_id", data.razorpay_order_id)
      .eq("status", "pending");
    return { ok: true };
  });

// Retry payment for an existing unpaid order.
export const retryPayment = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ orderNumber: z.string().trim().max(40), accessCode: z.string().trim().min(6).max(40) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { razorpayKeys, createRazorpayOrder } = await import("./razorpay.server");
    const keys = razorpayKeys();
    if (!keys) return { ok: false as const, error: "Online payments are not set up yet." };
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("id, order_number, status, total_paise")
      .eq("order_number", data.orderNumber.toUpperCase())
      .eq("access_code", data.accessCode.toUpperCase())
      .maybeSingle();
    if (!order)
      return { ok: false as const, error: "Order not found." };
    if (order.status === "paid") return { ok: false as const, error: "This order is already paid." };
    const rzpOrderId = await createRazorpayOrder(order.total_paise, order.order_number);
    const {error} = await supabaseAdmin.from("orders").update({ razorpay_order_id: rzpOrderId, status: "pending" }).eq("id", order.id).neq("status","paid").select("id").single();
    if(error) return {ok:false as const,error:"Refresh your order before retrying."};
    return { ok: true as const, keyId: keys.keyId, razorpayOrderId: rzpOrderId, amount: order.total_paise, orderNumber: order.order_number };
  });

// Guest order lookup: order number + private access code shown only to the buyer.
export const lookupOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ orderNumber: z.string().trim().max(40), accessCode: z.string().trim().min(6).max(40) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("order_number, status, fulfilment_status, full_name, address_line1, address_line2, city, state, pincode, subtotal_paise, shipping_paise, tax_paise, total_paise, created_at, failure_reason, order_items(product_name, size_label, unit_price_paise, quantity)")
      .eq("order_number", data.orderNumber.toUpperCase())
      .eq("access_code", data.accessCode.toUpperCase())
      .maybeSingle();
    if (!order) return null;
    return order;
  });
