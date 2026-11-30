import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-10 pt-16 text-center md:pt-24">
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <h1 className="font-display text-4xl md:text-6xl">{title}</h1>
      {intro && <div className="mt-5 text-muted-foreground">{intro}</div>}
    </div>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 text-[15px] leading-relaxed text-foreground/85 [&_h2]:pt-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
      {children}
    </div>
  );
}

export function Placeholder({ children }: { children: ReactNode }) {
  return <span className="border border-dashed border-highlight/50 bg-highlight-soft px-1.5 py-0.5 text-highlight">{children}</span>;
}

export function DraftNotice() {
  return (
    <p className="border border-dashed border-highlight/40 bg-highlight-soft px-4 py-3 text-sm text-highlight">
      Draft policy: highlighted items are placeholders. Replace them with your real business terms before launch.
    </p>
  );
}
