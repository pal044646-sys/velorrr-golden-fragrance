import { Link } from "@tanstack/react-router";
import { ChevronDown, Ear, Hand, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProductWithVariants } from "@/lib/store.functions";

const heading = "font-display text-3xl font-semibold text-foreground md:text-4xl";

const concentrationRanges = [
  { name: "Perfume extract", range: "15–40%" },
  { name: "Eau de parfum", range: "10–20%" },
  { name: "Eau de toilette", range: "5–15%" },
  { name: "Eau de cologne", range: "3–8%" },
];

const pulsePoints = [
  { label: "Wrists", icon: Hand },
  { label: "Neck", icon: UserRound },
  { label: "Behind the ears", icon: Ear },
];

export function ProductNotes({ product }: { product: ProductWithVariants }) {
  const layers = [
    { name: "Top", notes: product.top_notes, moment: "The opening of the fragrance" },
    { name: "Heart", notes: product.heart_notes, moment: "The scent as it settles" },
    { name: "Base", notes: product.base_notes, moment: "The notes that linger" },
  ].filter(({ notes }) => notes.trim().length > 0);

  if (layers.length === 0) return null;

  return (
    <section aria-labelledby="fragrance-notes" className="border-y border-border bg-campaign px-4 py-7 md:px-7 md:py-9">
      <h2 id="fragrance-notes" className={heading}>Fragrance notes</h2>
      <Tabs defaultValue={layers[0].name} className="mt-4">
        <TabsList aria-label="Fragrance note layers" className="border border-border bg-card">
          {layers.map(({ name }) => (
            <TabsTrigger key={name} value={name} className="px-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
        {layers.map(({ name, notes, moment }) => (
          <TabsContent key={name} value={name} className="mt-4">
            <p className="text-sm text-muted-foreground">{moment}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {notes.split(",").map((note) => note.trim()).filter(Boolean).map((note, index) => (
                <li key={`${note}-${index}`} className="rounded-sm border border-border bg-card px-3 py-2 text-sm font-semibold text-foreground">
                  {note}
                </li>
              ))}
            </ul>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

export function ProductDescription({ product }: { product: ProductWithVariants }) {
  const description = product.description.includes("[Placeholder description:")
    ? product.short_description
    : product.description.trim() || product.short_description;

  const features = [
    { label: "Fragrance family", value: product.family },
    { label: "Character", value: product.character },
    { label: "Occasion", value: product.occasion },
    { label: "Concentration", value: product.concentration },
    { label: "Performance", value: product.performance },
  ].filter(({ value }) => value.trim().length > 0);

  return (
    <section aria-labelledby="product-description" className="px-4 py-8 md:px-7 md:py-10">
      <h2 id="product-description" className={heading}>Product description</h2>
      <p className="mt-3 max-w-3xl whitespace-pre-line leading-relaxed text-foreground/85">{description}</p>
      <div className="mt-5 max-w-3xl">
        {features.length > 0 && (
          <Disclosure title="Key features">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
              {features.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs font-semibold text-primary">{label}</dt>
                  <dd className="mt-1 text-sm text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}
        <Disclosure title="Product and delivery information">
          {product.ingredients && <p><strong>Ingredients</strong> · {product.ingredients}</p>}
          {product.safety && <p><strong>Safety</strong> · {product.safety}</p>}
          <p>Shipping charges are shown in your bag.</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/shipping-policy" className="font-semibold text-primary underline underline-offset-4">Shipping policy</Link>
            <Link to="/returns" className="font-semibold text-primary underline underline-offset-4">Returns policy</Link>
          </div>
        </Disclosure>
      </div>
    </section>
  );
}

export function ProductUse({ product }: { product: ProductWithVariants }) {
  return (
    <section aria-labelledby="how-to-use" className="border-b border-border bg-campaign px-4 py-8 md:px-7 md:py-10">
      <h2 id="how-to-use" className={heading}>How to use</h2>
      {product.usage.trim() ? (
        <p className="mt-3 max-w-3xl whitespace-pre-line leading-relaxed text-foreground/85">{product.usage}</p>
      ) : (
        <>
          <p className="mt-2 leading-relaxed text-foreground/85">Spray lightly on clean skin at a pulse point and let the fragrance settle.</p>
          <ul className="mt-4 grid max-w-3xl grid-cols-3 gap-2 sm:gap-4">
            {pulsePoints.map(({ label, icon: Icon }) => (
              <li key={label} className="flex min-w-0 flex-col items-center gap-2 rounded-md border border-border bg-card px-2 py-4 text-center sm:p-5">
                <Icon aria-hidden="true" className="size-6 text-primary" />
                <span className="text-xs font-bold sm:text-sm">{label}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-7 max-w-3xl">
        <h3 className="font-display text-2xl font-semibold">Perfume concentration guide</h3>
        <dl className="mt-3 grid grid-cols-2 overflow-hidden rounded-md border border-border bg-card md:grid-cols-4">
          {concentrationRanges.map(({ name, range }) => (
            <div key={name} className="flex flex-col-reverse gap-1 border-r border-b border-border p-3 md:border-b-0 md:p-4">
              <dt className="text-xs font-semibold text-foreground sm:text-sm">{name}</dt>
              <dd className="font-display text-2xl font-bold text-primary sm:text-3xl">{range}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted-foreground">
          Typical ranges for alcohol-based fragrances.{" "}
          <a
            href="https://ifrafragrance.org/transparency-list/about-the-ifra-transparency-list"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            International Fragrance Association
          </a>
        </p>
      </div>
    </section>
  );
}

export function ProductFaqs({ product }: { product: ProductWithVariants }) {
  const sizes = product.product_variants.map((variant) => variant.size_label);
  return (
    <section aria-labelledby="product-faqs" className="border-b border-border px-4 py-8 md:px-7 md:py-10">
      <h2 id="product-faqs" className={heading}>FAQs</h2>
      <div className="mt-4 max-w-3xl">
        <Disclosure title={`What does ${product.name} smell like?`}>
          <p>{product.short_description}</p>
        </Disclosure>
        {(product.top_notes || product.heart_notes || product.base_notes) && (
          <Disclosure title={`What are the notes in ${product.name}?`}>
            <dl className="grid gap-2 sm:grid-cols-3">
              {[
                ["Top", product.top_notes],
                ["Heart", product.heart_notes],
                ["Base", product.base_notes],
              ].filter(([, notes]) => notes.trim()).map(([label, notes]) => (
                <div key={label}>
                  <dt className="font-semibold">{label}</dt>
                  <dd>{notes}</dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}
        {sizes.length > 0 && (
          <Disclosure title="Which bottle sizes can I choose?">
            <p>{sizes.join(" and ")}. Choose a size at the top of the page to check its current stock.</p>
          </Disclosure>
        )}
      </div>
    </section>
  );
}

function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-border">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-primary transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-3 pb-4 text-sm leading-relaxed text-foreground/85">{children}</div>
    </details>
  );
}
