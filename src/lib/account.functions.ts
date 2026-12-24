import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const number = z.string().trim().min(1).max(40).toUpperCase();
const action = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("history"), offset: z.number().int().nonnegative() }),
  z.object({
    kind: z.literal("link"),
    number,
    code: z.string().trim().min(6).max(40).toUpperCase(),
  }),
  z.object({
    kind: z.literal("claim"),
    variant: z.string().uuid(),
    number,
    expected: z.number().int().nonnegative(),
  }),
]);

export const accountAction = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof action>) => action.parse(d))
  .handler(async ({ data }) => {
    const { customerId } = await import("./customer.server");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const id = await customerId();
    let message = "";
    if (data.kind === "link") {
      const result = await db
        .from("orders")
        .update({ customer_id: id })
        .eq("order_number", data.number)
        .eq("access_code", data.code)
        .is("customer_id", null)
        .is("reward_number", null)
        .select("id")
        .maybeSingle();
      message = result.data
        ? "Order linked."
        : "Could not link this order. Check both details or contact support.";
    }
    if (data.kind === "claim") {
      const { data: receipt, error } = await db.rpc("claim_bottle", {
        _customer: id,
        _variant: data.variant,
        _expected: data.expected,
        _ship_to: data.number,
      });
      message =
        error || !receipt
          ? "Check your history before retrying."
          : receipt === "stock"
            ? "This fragrance is out of stock."
            : receipt === "balance"
              ? "Your reward balance has changed."
              : receipt === "address"
                ? "Choose an eligible paid order."
                : "Your free bottle was ordered · " + receipt;
    }
    const offset = data.kind === "history" ? data.offset : 0;
    const [balance, history, addresses] = await Promise.all([
      db.rpc("customer_balance", { _customer: id }).single(),
      db
        .from("orders")
        .select(
          "order_number,status,fulfilment_status,total_paise,created_at,reward_number,order_items(product_name,size_label,unit_price_paise,quantity)",
        )
        .eq("customer_id", id)
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset, offset + 10),
      db
        .from("orders")
        .select("order_number,city,pincode")
        .eq("customer_id", id)
        .eq("status", "paid")
        .neq("fulfilment_status", "cancelled")
        .is("reward_number", null)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);
    if (!history.data || !balance.data || !addresses.data)
      throw new Error("Unable to load account.");
    return {
      message,
      offset,
      more: history.data.length > 10,
      orders: history.data.slice(0, 10),
      addresses: addresses.data,
      ...balance.data,
    };
  });
