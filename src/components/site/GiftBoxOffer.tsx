import { Link } from "@tanstack/react-router";
import { GiftBoxPreview } from "@/components/site/GiftBoxPreview";
import { Button } from "@/components/ui/button";
import { BOX_DEFAULT_FRAGRANCES, COMBOS, FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";

export function GiftBoxOffer() {
  return (
    <section
      id="box"
      className="flex scroll-mt-32 flex-col border border-highlight/40 bg-card text-card-foreground"
    >
      <Link to="/gift-box" aria-label="View the 3-in-1 Combo Pack">
        <GiftBoxPreview slots={BOX_DEFAULT_FRAGRANCES} />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="eyebrow mb-2 text-highlight">Limited offer · 3 × 30 ml</p>
        <h2 className="font-display text-3xl">{COMBOS.box.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick any three of our five fragrances for your gift box.
        </p>
        <p className="mt-3 text-xl font-bold">{formatINR(FIXED_COMBO_PRICES.box!)}</p>
        <div className="mt-auto pt-4">
          <p className="mb-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
            Buy this pack and save ₹300 on your next Full Collection.{" "}
            <Link to="/support" className="font-semibold text-highlight underline underline-offset-2">
              Claim through support
            </Link>
          </p>
          <Button asChild size="lg" className="w-full font-bold">
            <Link to="/gift-box">Build your Combo Pack</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
