import type { ComboType } from "./offers";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartLine = {
  variantId: string;
  slug: string;
  name: string;
  sizeLabel: string;
  unitPrice: number;
  image: string;
  quantity: number;
  stock: number;
  /** Set for combo-offer lines; variantId is then a synthetic key. */
  combo?: { type: ComboType; variantIds: string[] };
};

type CartCtx = {
  lines: CartLine[];
  count: number;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (line: CartLine) => void;
  setQuantity: (variantId: string, q: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "ittrafa-cart-v1";
const LEGACY_KEY = "velorrr-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(KEY, JSON.stringify(lines));
    localStorage.removeItem(LEGACY_KEY);
  }, [lines, loaded]);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      open,
      setOpen,
      add: (line) =>
        setLines((prev) => {
          const existing = prev.find((l) => l.variantId === line.variantId);
          if (existing)
            return prev.map((l) =>
              l.variantId === line.variantId
                ? { ...l, ...line, quantity: Math.min(l.quantity + line.quantity, line.stock, 10) }
                : l,
            );
          return [...prev, { ...line, quantity: Math.min(line.quantity, line.stock, 10) }];
        }),
      setQuantity: (id, q) =>
        setLines((prev) =>
          prev.map((l) => (l.variantId === id ? { ...l, quantity: Math.max(1, Math.min(q, l.stock, 10)) } : l)),
        ),
      remove: (id) => setLines((prev) => prev.filter((l) => l.variantId !== id)),
      clear: () => setLines([]),
    }),
    [lines, open],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
