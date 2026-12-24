import { createFileRoute, Link } from "@tanstack/react-router";
import { useCustomerSession } from "@/lib/customer-session";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { cartLineKey, isTimedCartOfferLine, useCart, useCartOfferCountdown } from "@/lib/cart";
import { settingsQuery } from "@/lib/queries";
import { computeTotals, formatINR } from "@/lib/pricing";
import { createCheckout, reportPaymentIssue, verifyPayment } from "@/lib/checkout.functions";
import { openRazorpay } from "@/lib/razorpay-client";
import { QtyStepper } from "@/components/site/CartDrawer";
import { PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Bag & Checkout — Ittrafa" },
      { name: "description", content: "Review your bag and check out securely." },
      { property: "og:title", content: "Your Bag — Ittrafa" },
      { property: "og:description", content: "Review your bag and check out securely." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

const FIELDS = [
  ["full_name", "Full name"], ["email", "Email"], ["phone", "Mobile number"], ["address_line1", "Street address"],
  ["address_line2", "Address line 2 (optional)"], ["city", "City"], ["state", "State"], ["pincode", "PIN code"],
] as const;

type Result = { kind: "success" | "failed" | "cancelled" | "pending"; orderNumber: string; accessCode: string; message?: string };

function CartPage() {
  const cart = useCart();
  const customer = useCustomerSession();
  const { data: s } = useQuery(settingsQuery());
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const hasCartOffer = cart.lines.some(isTimedCartOfferLine);
  const { seconds, unavailable } = useCartOfferCountdown(hasCartOffer);
  const checkingOffer = hasCartOffer && seconds === null && !unavailable;
  const offerBlocked = hasCartOffer && (seconds === null || seconds === 0);
  const totals = computeTotals(cart.lines.map((l) => ({ unitPrice: l.unitPrice, quantity: l.quantity })), s ?? { shipping_fee_paise: 0, free_shipping_over_paise: 0, tax_percent: 0 });

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (offerBlocked) return;
    setBusy(true);
    try {
      const res = await createCheckout({
        data: {
          customer: { address_line2: "", ...form },
          items: cart.lines.filter((l) => !l.combo).map((l) => ({
            variantId: l.variantId,
            quantity: l.quantity,
            regular30ml: l.regular30ml,
          })),
          combos: cart.lines.filter((l) => l.combo).map((l) => ({ type: l.combo!.type, variantIds: l.combo!.variantIds, quantity: l.quantity })),
        },
      });
      if (!res.ok) { toast.error(res.error); return; }
      const r = await openRazorpay({ ...res, prefill: { name: form.full_name, email: form.email, contact: form.phone } });
      if (r.status === "success") {
        const v = await verifyPayment({ data: r });
        if (v.ok) { cart.clear(); setResult({ kind: "success", orderNumber: res.orderNumber, accessCode: res.accessCode }); }
        else setResult({ kind: "pending", orderNumber: res.orderNumber, accessCode: res.accessCode, message: "We're confirming your payment." });
      } else {
        await reportPaymentIssue({ data: { razorpay_order_id: res.razorpayOrderId, kind: r.status, reason: r.status === "failed" ? r.reason : "" } });
        setResult({ kind: r.status, orderNumber: res.orderNumber, accessCode: res.accessCode, message: r.status === "failed" ? r.reason : undefined });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Please check your details and try again.");
    } finally { setBusy(false); }
  };

  if (result) {
    const title = { success: "Thank you, your order is confirmed", failed: "Payment failed", cancelled: "Payment cancelled", pending: "Payment pending" }[result.kind];
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="eyebrow">Order {result.orderNumber}</p>
        <h1 className="mt-4 font-display text-4xl">{title}</h1>
        {result.message && <p className="mt-3 text-muted-foreground">{result.message}</p>}
        <p className="mt-4 text-sm text-muted-foreground">You can check this order anytime on the order status page with your order number and this private access code: <strong className="text-foreground">{result.accessCode}</strong>. Keep it safe.</p>
        <div className="mt-8 flex justify-center gap-3">
          {result.kind !== "success" && <Button onClick={() => setResult(null)}>Try again</Button>}
          <Button asChild variant="outline"><Link to="/order-status">Order status</Link></Button>
        </div>
      </div>
    );
  }

  if (cart.lines.length === 0)
    return (
      <div className="px-5 pb-24 text-center">
        <PageHeader title="Your bag is empty" />
        <Button asChild><Link to="/shop">Discover fragrances</Link></Button>
      </div>
    );

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:grid-cols-[1fr_380px] md:px-8">
      <form onSubmit={pay} className="space-y-5">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">{customer ? "This order will appear in your account." : <>Guest checkout · <Link to="/account" className="underline">Sign in for rewards</Link></>}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map(([k, label]) => (
            <div key={k} className={k.startsWith("address") ? "sm:col-span-2" : ""}>
              <Label htmlFor={k}>{label}</Label>
              <Input id={k} required={k !== "address_line2"} type={k === "email" ? "email" : "text"} inputMode={k === "phone" || k === "pincode" ? "numeric" : undefined} value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-1.5" />
            </div>
          ))}
        </div>
        {offerBlocked && (
          <p className="rounded-sm border border-border bg-accent p-3 text-sm" role="status">
            {checkingOffer
              ? "Checking your 30 ml cart offer…"
              : "Your 30 ml cart offer is unavailable. Remove those items to continue."}
          </p>
        )}
        <Button type="submit" size="lg" variant="buy" className="w-full" disabled={busy || offerBlocked}>{busy ? "Processing…" : `Pay ${formatINR(totals.total)}`}</Button>
        <p className="text-xs text-muted-foreground">Secure payment by Razorpay: UPI, cards and net banking.</p>
      </form>
      <aside className="h-fit space-y-4 border border-border bg-card p-6">
        <h2 className="font-display text-2xl">Your bag</h2>
        {cart.lines.map((l) => (
          <div key={cartLineKey(l)} className="flex gap-3 text-sm">
            <img src={l.image} alt={l.name} className="h-16 w-14 object-cover" />
            <div className="flex-1">
              <p>{l.name} · {l.sizeLabel}</p>
              <div className="mt-1 flex items-center gap-3">
                <QtyStepper value={l.quantity} max={l.stock} onChange={(n) => cart.setQuantity(cartLineKey(l), n)} />
                <button className="text-xs text-muted-foreground hover:text-destructive" onClick={() => cart.remove(cartLineKey(l))}>Remove</button>
              </div>
            </div>
            <p>{formatINR(l.unitPrice * l.quantity)}</p>
          </div>
        ))}
        <dl className="space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(totals.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{formatINR(totals.shipping)}</dd></div>
          <div className="flex justify-between"><dt>Taxes</dt><dd>{formatINR(totals.tax)}</dd></div>
          <div className="flex justify-between border-t border-border pt-2 text-base text-highlight"><dt>Total</dt><dd>{formatINR(totals.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
