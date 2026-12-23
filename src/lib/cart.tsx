import { useQuery } from "@tanstack/react-query";
import { CART_OFFER_REGULAR_PRICE, COMBOS, COMBO_TYPES, comboPrice, isCartOfferVariant, type ComboType } from "./offers";
import { getCartOffer } from "./checkout.functions";
import { resolveImage } from "./product-images";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartLine = {
  variantId: string;
  slug: string;
  name: string;
  sizeLabel: string;
  unitPrice: number;
  referenceUnitPrice?: number;
  image: string;
  quantity: number;
  stock: number;
  regular30ml?: true;
  /** Set for combo-offer lines; variantId is then a synthetic key. */
  combo?: { type: ComboType; variantIds: string[] };
};

export function cartLineKey(line: CartLine) {
  return line.regular30ml ? `regular-30ml-${line.variantId}` : line.variantId;
}

export function isTimedCartOfferLine(line: CartLine) {
  return !line.combo && !line.regular30ml && isCartOfferVariant(line.sizeLabel, line.slug);
}

export function cartQuantityForVariant(lines: CartLine[], variantId: string) {
  return lines.reduce((quantity, line) => {
    const includesVariant = line.combo
      ? line.combo.variantIds.includes(variantId)
      : line.variantId === variantId;
    return quantity + (includesVariant ? line.quantity : 0);
  }, 0);
}

type ComboSelection = {
  p: { slug: string; name: string; image_url: string };
  v: { id: string; size_label: string; price_paise: number; stock: number };
};

export function makeComboCartLine(type: ComboType, items: ComboSelection[], image?: string): CartLine | null {
  const prices = items.map(({ v }) => v.price_paise);
  const price = comboPrice(type, prices);
  if (price === null || items.some(({ v }) => v.stock <= 0)) return null;
  const first = items[0];
  const ids = items.map(({ v }) => v.id).sort();
  const referenceUnitPrice = type === "box"
    ? items.length * CART_OFFER_REGULAR_PRICE
    : prices.every((value) => value > 0) ? prices.reduce((sum, value) => sum + value, 0) : undefined;
  return {
    variantId: `combo-${type}-${ids.join("-")}`,
    slug: first.p.slug,
    name: `${COMBOS[type].title}: ${items.map(({ p }) => p.name).join(", ")}`,
    sizeLabel: first.v.size_label,
    unitPrice: price,
    referenceUnitPrice,
    image: image ?? resolveImage(first.p.image_url),
    quantity: 1,
    stock: Math.min(10, ...items.map(({ v }) => v.stock)),
    combo: { type, variantIds: ids },
  };
}

export function useCartOfferCountdown(enabled: boolean) {
  const { data, dataUpdatedAt, isError } = useQuery({
    queryKey: ["cart-offer-window"],
    queryFn: () => getCartOffer(),
    enabled,
    staleTime: Infinity,
  });
  const [, tick] = useState(0);
  const deadline = data?.expiresAt == null ? null : dataUpdatedAt + data.expiresAt - data.serverNow;
  useEffect(() => {
    if (!enabled || deadline === null || deadline <= Date.now()) return;
    const interval = window.setInterval(() => {
      tick((previous) => previous + 1);
      if (Date.now() >= deadline) window.clearInterval(interval);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [deadline, enabled]);
  return {
    seconds: deadline === null ? null : Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
    unavailable: isError || data?.expiresAt === null,
  };
}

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
      if (raw) {
        const saved: CartLine[] = JSON.parse(raw);
        setLines(saved.filter((line) => !line.combo || COMBO_TYPES.includes(line.combo.type)));
      }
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
          const key = cartLineKey(line);
          if (prev.some((l) => cartLineKey(l) === key))
            return prev.map((l) =>
              cartLineKey(l) === key
                ? { ...l, ...line, quantity: Math.min(l.quantity + line.quantity, line.stock, 10) }
                : l,
            );
          return [...prev, { ...line, quantity: Math.min(line.quantity, line.stock, 10) }];
        }),
      setQuantity: (id, q) =>
        setLines((prev) =>
          prev.map((l) => (cartLineKey(l) === id ? { ...l, quantity: Math.max(1, Math.min(q, l.stock, 10)) } : l)),
        ),
      remove: (id) => setLines((prev) => prev.filter((l) => cartLineKey(l) !== id)),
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
