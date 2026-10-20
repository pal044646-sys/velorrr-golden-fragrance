import { createFileRoute } from "@tanstack/react-router";

// Razorpay webhook: verifies X-Razorpay-Signature before touching any order.
export const Route = createFileRoute("/api/public/razorpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["RAZORPAY_WEBHOOK_SECRET"];
        if (!secret) return new Response("Not configured", { status: 503 });
        const raw = await request.text();
        const signature = request.headers.get("x-razorpay-signature") ?? "";
        const { hmacSha256Hex, safeEqual } = await import("@/lib/razorpay.server");
        const expected = await hmacSha256Hex(secret, raw);
        if (!safeEqual(expected, signature)) return new Response("Invalid signature", { status: 401 });

        const event = JSON.parse(raw) as {
          event: string;
          payload?: { payment?: { entity?: { id: string; order_id: string; error_description?: string } } };
        };
        const payment = event.payload?.payment?.entity;
        if (!payment?.order_id) return Response.json({ ignored: true });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (event.event === "payment.captured" || event.event === "order.paid") {
          // Idempotent: repeated deliveries do nothing once the order is paid.
          await supabaseAdmin.rpc("mark_order_paid", { _razorpay_order_id: payment.order_id, _payment_id: payment.id });
        } else if (event.event === "payment.failed") {
          await supabaseAdmin
            .from("orders")
            .update({ status: "failed", failure_reason: payment.error_description ?? "Payment failed" })
            .eq("razorpay_order_id", payment.order_id)
            .eq("status", "pending");
        }
        return Response.json({ ok: true });
      },
    },
  },
});
