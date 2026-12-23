import { Link } from "@tanstack/react-router";
import { GiftBoxPreview } from "@/components/site/GiftBoxPreview";
import { Button } from "@/components/ui/button";
import { BOX_DEFAULT_FRAGRANCES, COMBOS, FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";

export function GiftBoxOffer({ home = false }: { home?: boolean }) {
  if (home) {
    return (
      <article id="box" className="flex w-full min-w-0 scroll-mt-32 flex-col overflow-hidden rounded-sm bg-card text-card-foreground">
        <Link to="/gift-box" aria-label="See the 3-in-1 Gift Box" className="block">
          <GiftBoxPreview slots={BOX_DEFAULT_FRAGRANCES} />
        </Link>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-highlight">
            Limited Offer · 3 × 30 ml
          </p>
          <h3 className="mt-1 font-display text-3xl">
            <Link to="/gift-box" className="hover:text-primary">Buy all 3 in one pack</Link>
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick any three of our five fragrances for your gift box.
          </p>
          <p className="mt-3 text-xl font-bold">{formatINR(FIXED_COMBO_PRICES.box!)}</p>
          <div className="mt-auto pt-3">
            <p className="mb-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              Buy this pack and save ₹300 on your next Full Collection.{" "}
              <Link to="/support" className="font-semibold text-highlight underline underline-offset-2">
                Claim through support
              </Link>
            </p>
            <Button asChild size="lg" className="w-full font-bold">
              <Link to="/gift-box">Build your gift box</Link>
            </Button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <section id="box" className="scroll-mt-32 flex flex-col border border-highlight/40 bg-card">
      <Link to="/gift-box" aria-label="See the 3-in-1 Gift Box">
        <GiftBoxPreview slots={BOX_DEFAULT_FRAGRANCES} />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="font-display text-3xl">{COMBOS.box.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{COMBOS.box.blurb}</p>
        <p className="mt-3 font-display text-3xl text-highlight">{formatINR(FIXED_COMBO_PRICES.box!)}</p>
        <div className="mt-auto pt-4">
          <Button asChild size="lg" className="w-full font-bold">
            <Link to="/gift-box">Build your gift box</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
