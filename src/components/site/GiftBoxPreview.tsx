import giftBox from "@/assets/gift-box/gift-box.jpg";
import { giftBoxBottles } from "@/lib/gift-box-images";

type Fragrance = { slug: string; name: string };

export function GiftBoxPreview({ slots, activeSlot, onSelectSlot, dragActive, dropSlot }: {
  slots: readonly (Fragrance | null)[];
  activeSlot?: number;
  onSelectSlot?: (index: number) => void;
  dragActive?: boolean;
  dropSlot?: number | null;
}) {
  const interactive = !!onSelectSlot;
  return (
    <div
      data-gift-box-main={onSelectSlot ? "" : undefined}
      data-gift-box-drop={interactive ? "" : undefined}
      className="relative isolate overflow-hidden bg-media"
    >
      <img
        src={giftBox}
        alt="Red Ittrafa gift box"
        width={1200}
        height={900}
        loading={interactive ? "eager" : "lazy"}
        fetchPriority={onSelectSlot ? "high" : undefined}
        decoding="async"
        className="block aspect-[4/3] w-full"
      />
      <div className="absolute inset-x-[15%] top-[51.6%] bottom-[11.5%] grid grid-cols-3 gap-x-[9.2%]">
        {slots.map((fragrance, index) => {
          const bottle = fragrance && giftBoxBottles[fragrance.slug];
          const content = bottle ? (
            <img
              src={bottle}
              alt={interactive ? "" : fragrance?.name ?? ""}
              loading={interactive ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="pointer-events-none h-[88%] w-[86%] object-contain drop-shadow-md"
            />
          ) : null;
          const dropHighlight = dropSlot === index
            ? "bg-primary-foreground/25 ring-2 ring-primary-foreground"
            : dragActive ? "ring-1 ring-primary-foreground/70" : "";
          const slotClass = `grid min-h-0 min-w-0 place-items-center rounded-[8%] ring-inset transition-shadow ${dropHighlight}`;
          return onSelectSlot ? (
            <button
              key={index}
              type="button"
              data-gift-box-slot={index}
              aria-label={fragrance ? `Return ${fragrance.name} to the side` : `Select empty slot ${index + 1}`}
              aria-pressed={fragrance ? undefined : activeSlot === index}
              onClick={() => onSelectSlot(index)}
              className={`${slotClass} cursor-pointer hover:ring-1 hover:ring-primary-foreground focus-visible:outline-primary-foreground ${activeSlot === index ? "ring-1 ring-primary-foreground/75" : ""}`}
            >
              {content}
            </button>
          ) : (
            <div key={index} className={slotClass}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
