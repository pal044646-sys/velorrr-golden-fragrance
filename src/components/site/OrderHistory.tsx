import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accountAction } from "@/lib/account.functions";
import { productsQuery } from "@/lib/queries";
import { isCartOfferVariant } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";

type Account = Awaited<ReturnType<typeof accountAction>>;
const step = 500000;
export function OrderHistory() {
  const [account, setAccount] = useState<Account>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(false);
  const products = useQuery(productsQuery());
  async function run(data: NonNullable<Parameters<typeof accountAction>[0]>["data"]) {
    setBusy(true);
    setError(false);
    try {
      setAccount(await accountAction({ data }));
      if (data.kind === "claim") void products.refetch();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  const load = (offset = 0) => run({ kind: "history", offset });
  useEffect(() => {
    void load();
  }, []);
  const spent = account?.spent ?? 0;
  const redeemed = account?.redeemed ?? 0;
  const available = Math.max(0, Math.floor(spent / step) - redeemed);
  const remaining = (redeemed + available + 1) * step - spent;
  const bottles =
    products.data?.flatMap((p) =>
      p.product_variants
        .filter((v) => v.stock > 0 && isCartOfferVariant(v.size_label, p.slug))
        .map((v) => ({ id: v.id, name: p.name })),
    ) ?? [];
  function submit(e: FormEvent<HTMLFormElement>, kind: "link" | "claim") {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const number = String(form.get("number"));
    if (kind === "link") {
      void run({ kind, number, code: String(form.get("code")) });
      e.currentTarget.reset();
    } else if (
      window.confirm(
        "Send one free 30 ml bottle to the delivery address of " + number + "? Total ₹0.",
      )
    ) {
      void run({ kind, number, variant: String(form.get("variant")), expected: redeemed });
    }
  }
  return (
    <section className="grid gap-4 border-t pt-6 text-sm" aria-busy={busy}>
      {busy ? (
        <p role="status">Updating orders…</p>
      ) : error ? (
        <div role="alert">
          Could not update your history. Refresh before trying again.{" "}
          <Button variant="outline" onClick={() => load()}>
            Refresh
          </Button>
        </div>
      ) : (
        account?.message && (
          <p role="status" className="rounded-lg bg-muted p-3">
            {account.message}
          </p>
        )
      )}
      {account && (
        <>
          <div className="grid gap-3 rounded-2xl bg-secondary p-5 text-secondary-foreground">
            <h2 className="flex items-center gap-2 font-display text-2xl">
              <Gift aria-hidden />
              Ittrafa rewards
            </h2>
            <p>
              One free 30 ml perfume for every ₹5,000 in paid purchases. Shipping, taxes and
              cancelled orders are excluded.
            </p>
            <p className="font-semibold">
              {formatINR(spent, 0)} spent · {redeemed} claimed · {available} available
            </p>
            <progress
              className="w-full accent-primary"
              aria-label="Progress towards next bottle"
              value={Math.max(0, step - remaining)}
              max={step}
            />
            <p>{formatINR(remaining, 0)} to your next bottle</p>
            {available > 0 &&
              (bottles.length ? (
                <form onSubmit={(e) => submit(e, "claim")} className="grid gap-3">
                  <label>
                    Choose your free 30 ml perfume
                    <select
                      required
                      name="variant"
                      className="mt-1 w-full rounded-lg border bg-background p-3 text-foreground"
                      defaultValue=""
                    >
                      <option disabled value="">
                        Select fragrance
                      </option>
                      {bottles.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Deliver to a previous order address
                    <select
                      required
                      name="number"
                      className="mt-1 w-full rounded-lg border bg-background p-3 text-foreground"
                      defaultValue=""
                    >
                      <option disabled value="">
                        Select order
                      </option>
                      {account.addresses.map((a) => (
                        <option key={a.order_number} value={a.order_number}>
                          {a.order_number} · {a.city} {a.pincode}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Button disabled={busy || error}>Claim one bottle · ₹0</Button>
                </form>
              ) : (
                <p>
                  {products.isPending
                    ? "Checking stock…"
                    : "No bottles available right now. Your rewards are saved."}
                </p>
              ))}
          </div>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Order history</h2>
            <Button variant="outline" disabled={busy} onClick={() => load()}>
              Refresh
            </Button>
          </div>
          {!account.orders.length && <p>No orders on this page. Add a guest order below.</p>}
          {account.orders.map((o) => (
            <details className="rounded-xl border p-4" key={o.order_number}>
              <summary className="cursor-pointer">
                <strong>{o.order_number}</strong> ·{" "}
                {new Date(o.created_at).toLocaleDateString("en-IN")} ·{" "}
                {o.reward_number ? "Free bottle" : formatINR(o.total_paise, 0)}
                <span className="mt-1 block capitalize">
                  {o.status} ·{" "}
                  {o.fulfilment_status === "unfulfilled"
                    ? "Awaiting dispatch"
                    : o.fulfilment_status}
                </span>
              </summary>
              {o.order_items.map((item, i) => (
                <p className="mt-3 border-t pt-3" key={i}>
                  {item.quantity} × {item.product_name} · {item.size_label} ·{" "}
                  {formatINR(item.unit_price_paise * item.quantity, 0)}
                </p>
              ))}
            </details>
          ))}
          <div className="flex gap-3">
            {account.offset > 0 && (
              <Button disabled={busy} variant="outline" onClick={() => load(account.offset - 10)}>
                Newer orders
              </Button>
            )}
            {account.more && (
              <Button disabled={busy} variant="outline" onClick={() => load(account.offset + 10)}>
                Older orders
              </Button>
            )}
          </div>
          <details>
            <summary className="cursor-pointer font-semibold">Add a guest order</summary>
            <form onSubmit={(e) => submit(e, "link")} className="mt-3 grid gap-3">
              <label>
                Order number
                <Input name="number" required maxLength={40} />
              </label>
              <label>
                Private access code
                <Input
                  type="password"
                  autoComplete="off"
                  name="code"
                  required
                  minLength={6}
                  maxLength={40}
                />
              </label>
              <Button disabled={busy}>Link to this account</Button>
            </form>
          </details>
        </>
      )}
    </section>
  );
}
