import { Link } from "@tanstack/react-router";
import { CalendarDays, ChevronDown, Clock3, Sparkles, SprayCan, UsersRound } from "lucide-react";
import type { ReactNode } from "react";
import pulsePointsImage from "@/assets/product-editorial/pulse-points.jpg";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { productEditorial } from "@/lib/product-editorial";
import type { ProductWithVariants } from "@/lib/store.functions";

const heading = "font-display text-3xl font-semibold text-foreground md:text-4xl";

const concentrationRanges = [
  { name: "Perfume extract", range: "15–40%" },
  { name: "Eau de parfum", range: "10–20%" },
  { name: "Eau de toilette", range: "5–15%" },
  { name: "Eau de cologne", range: "3–8%" },
];

const pulsePoints = ["Behind the ears", "On your wrist", "On the neck"];

function fragranceLayers(product: ProductWithVariants) {
  return [
    { name: "Top", notes: product.top_notes, moment: "The opening of the fragrance" },
    { name: "Heart", notes: product.heart_notes, moment: "The scent as it settles" },
    { name: "Base", notes: product.base_notes, moment: "The notes that linger" },
  ].filter(({ notes }) => notes.trim().length > 0);
}

export function ProductNotes({ product }: { product: ProductWithVariants }) {
  const layers = fragranceLayers(product);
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
  const editorial = productEditorial[product.slug];
  const storedDescription = product.description.trim();
  const description = storedDescription && !storedDescription.includes("[Placeholder description:")
    ? storedDescription
    : editorial?.description ?? product.short_description;

  const features = [
    { label: "Fragrance family", value: product.family, icon: Sparkles },
    { label: "Made for", value: editorial ? "Unisex" : "", icon: UsersRound },
    { label: "Occasion", value: product.occasion, icon: CalendarDays },
    { label: "Concentration", value: product.concentration, icon: SprayCan },
    { label: "Wear time", value: product.performance, icon: Clock3 },
  ].filter(({ value }) => value.trim().length > 0);

  return (
    <section aria-labelledby="product-description" className="px-4 py-8 md:px-7 md:py-10">
      <h2 id="product-description" className={heading}>Product description</h2>
      <p className="mt-3 max-w-3xl whitespace-pre-line leading-relaxed text-foreground/85">{description}</p>
      {features.length > 0 && (
        <dl className="mt-5 grid max-w-3xl grid-cols-[repeat(auto-fit,minmax(6.25rem,1fr))] gap-2">
          {features.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex flex-col items-center rounded-md border border-border bg-card px-2 py-3 text-center sm:p-4">
              <Icon aria-hidden="true" className="mb-2 size-6 text-primary sm:size-7" />
              <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xs font-bold text-foreground sm:text-sm">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-5 max-w-3xl">
        {product.character.trim() && (
          <Disclosure title="Key features">
            <dl>
              <dt className="text-xs font-semibold text-primary">Character</dt>
              <dd className="mt-1 text-sm text-foreground">{product.character}</dd>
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

export function ProductCatalog({ product }: { product: ProductWithVariants }) {
  const editorial = productEditorial[product.slug];
  if (!editorial) return null;

  const layers = fragranceLayers(product);

  return (
    <section aria-labelledby="product-catalog" className="overflow-hidden border-y border-border">
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] bg-offer-band text-offer-foreground">
        <div className="flex flex-col justify-center px-4 py-6 sm:px-8 md:px-10 lg:px-14">
          <p className="eyebrow text-offer-foreground/90">{product.name}</p>
          <h2 id="product-catalog" className="mt-2 text-2xl leading-[1.05] font-bold sm:text-4xl lg:text-6xl">
            {editorial.headline}
          </h2>
          <p className="mt-3 text-xs font-semibold text-offer-foreground/90 sm:text-sm">
            {product.family} · Unisex
          </p>
        </div>
        <div className="relative aspect-[4/3] bg-media">
          <img
            src={editorial.image}
            alt={editorial.imageAlt}
            width={1120}
            height={840}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      </div>
      {layers.length > 0 && (
        <dl aria-label="Fragrance profile" className="grid auto-cols-fr grid-flow-col divide-x divide-border bg-campaign px-2 py-4 md:px-7 md:py-6">
          {layers.map(({ name, notes }) => (
            <div key={name} className="min-w-0 px-2 sm:px-4">
              <dt className="text-xs font-bold uppercase tracking-wider text-primary">{name}</dt>
              <dd className="mt-1 text-xs leading-snug font-semibold sm:text-base">{notes}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export function ProductUse({ product }: { product: ProductWithVariants }) {
  return (
    <section aria-labelledby="how-to-use" className="border-b border-border bg-campaign px-4 py-8 md:px-7 md:py-10">
      <h2 id="how-to-use" className={heading}>How to use</h2>
      <p className="mt-3 max-w-3xl whitespace-pre-line leading-relaxed text-foreground/85">
        {product.usage.trim() || "Spray lightly on clean skin at a pulse point and let the fragrance settle."}
      </p>
      <figure className="mt-5 max-w-3xl overflow-hidden rounded-md border border-border">
        <img
          src={pulsePointsImage}
          alt="Applying Ittrafa perfume behind the ear, on the inner wrist and on the side of the neck"
          width={1440}
          height={480}
          loading="lazy"
          className="block aspect-[3/1] w-full"
        />
        <figcaption className="grid grid-cols-3 divide-x divide-primary-foreground/30 bg-primary text-center text-primary-foreground">
          {pulsePoints.map((label) => (
            <span key={label} className="px-1 py-2.5 text-xs font-bold sm:text-sm">{label}</span>
          ))}
        </figcaption>
      </figure>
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
  const editorial = productEditorial[product.slug];
  const layers = fragranceLayers(product);
  return (
    <section aria-labelledby="product-faqs" className="border-b border-border px-4 py-8 md:px-7 md:py-10">
      <h2 id="product-faqs" className={heading}>FAQs</h2>
      <div className="mt-4 max-w-3xl">
        <Disclosure title={`What does ${product.name} smell like?`}>
          <p>{product.short_description}</p>
        </Disclosure>
        {layers.length > 0 && (
          <Disclosure title={`What are the notes in ${product.name}?`}>
            <dl className="grid gap-2 sm:grid-cols-3">
              {layers.map(({ name, notes }) => (
                <div key={name}>
                  <dt className="font-semibold">{name}</dt>
                  <dd>{notes}</dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}
        {editorial && (
          <>
            <Disclosure title={`Is ${product.name} a sweet fragrance?`}>
              <p>{editorial.sweetness}</p>
            </Disclosure>
            <Disclosure title={`Is ${product.name} good for date night?`}>
              <p>{editorial.dateNight}</p>
            </Disclosure>
            <Disclosure title={`Who can enjoy ${product.name}?`}>
              <p>{editorial.audience}</p>
            </Disclosure>
          </>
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
