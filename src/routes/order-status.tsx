import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { lookupOrder } from "@/lib/checkout.functions";
import { formatINR } from "@/lib/pricing";
import { PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/order-status")({
  head: () => ({
    meta: [
      { title: "Order Status — Ittrafa" },
      { name: "description", content: "Check the status of your Ittrafa order." },
      { property: "og:title", content: "Order Status — Ittrafa" },
      { property: "og:description", content: "Check the status of your Ittrafa order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrderStatus,
});

type Order = NonNullable<Awaited<ReturnType<typeof lookupOrder>>>;

function OrderStatus() {
  const [num, setNum] = useState("");
  const [code, setCode] = useState("");
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrder(await lookupOrder({ data: { orderNumber: num, accessCode: code } }));
  };
  return (
    <div className="px-5 pb-16">
      <PageHeader eyebrow="Orders" title="Order status" />
      <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-3">
        <Input required placeholder="Order number (e.g. ITT-1001)" value={num} onChange={(e) => setNum(e.target.value)} aria-label="Order number" />
        <Input required placeholder="Order access code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Order access code" />
        <Button type="submit">Check status</Button>
      </form>
      {order === null && <p className="mt-8 text-center text-muted-foreground">No order found with those details.</p>}
      {order && (
        <div className="mx-auto mt-10 max-w-md space-y-3 border border-border bg-card p-6 text-sm">
          <p className="font-display text-2xl">{order.order_number}</p>
          <p>Payment: <span className="text-highlight">{order.status}</span> · Delivery: <span className="text-highlight">{order.fulfilment_status}</span></p>
          {order.order_items.map((i, k) => <p key={k}>{i.quantity} × {i.product_name} ({i.size_label}) — {formatINR(i.unit_price_paise * i.quantity)}</p>)}
          <p className="border-t border-border pt-3">Total: {formatINR(order.total_paise)}</p>
          <p className="text-muted-foreground">{order.full_name}, {order.address_line1} {order.address_line2}, {order.city}, {order.state} {order.pincode}</p>
        </div>
      )}
    </div>
  );
}
