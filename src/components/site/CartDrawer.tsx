import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/pricing";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

export function QtyStepper({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="inline-flex items-center border border-border">
      <button aria-label="Decrease quantity" className="p-2 hover:text-highlight disabled:opacity-40" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus className="h-3 w-3" />
      </button>
      <span className="w-8 text-center text-sm" aria-live="polite">{value}</span>
      <button aria-label="Increase quantity" className="p-2 hover:text-highlight disabled:opacity-40" disabled={value >= Math.min(max, 10)} onClick={() => onChange(value + 1)}>
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}

export function CartDrawer() {
  const { lines, open, setOpen, setQuantity, remove } = useCart();
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col bg-background sm:max-w-md">
        <SheetTitle className="font-display text-2xl">Your bag</SheetTitle>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <p className="text-muted-foreground">Your bag is empty.</p>
            <Button asChild variant="outline" onClick={() => setOpen(false)}>
              <Link to="/shop">Discover fragrances</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto">
              {lines.map((l) => (
                <li key={l.variantId} className="flex gap-4 py-4">
                  <img src={l.image} alt={l.name} className="h-24 w-20 object-cover" loading="lazy" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex justify-between gap-2">
                      <div>
                        <p className="font-display text-lg leading-tight">{l.name}</p>
                        <p className="text-xs text-muted-foreground">{l.sizeLabel}</p>
                      </div>
                      <p className="text-sm">{formatINR(l.unitPrice * l.quantity)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <QtyStepper value={l.quantity} max={l.stock} onChange={(n) => setQuantity(l.variantId, n)} />
                      <button aria-label={`Remove ${l.name}`} onClick={() => remove(l.variantId)} className="p-2 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-4 border-t border-border pt-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Shipping and taxes are calculated in your bag.</p>
              <Button asChild className="w-full" size="lg" onClick={() => setOpen(false)}>
                <Link to="/cart">View bag & checkout</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
