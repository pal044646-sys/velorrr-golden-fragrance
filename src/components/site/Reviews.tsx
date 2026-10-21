const REVIEWS = [
  { name: "Ananya S.", city: "Mumbai", product: "Royal Oud", text: "Lasts all day and I get compliments every time. Feels far more expensive than it is." },
  { name: "Rahul M.", city: "Delhi", product: "Midnight Noir", text: "My go-to evening scent. Deep, smoky and very classy." },
  { name: "Priya K.", city: "Bengaluru", product: "Velvet Rose", text: "Soft, elegant rose — not overpowering at all. The packaging is beautiful too." },
  { name: "Arjun T.", city: "Pune", product: "Ocean Veil", text: "Fresh and clean, perfect for office and the summer heat." },
  { name: "Sneha R.", city: "Jaipur", product: "Golden Aura", text: "Bought the full collection combo — amazing value, and Golden Aura is my favourite." },
  { name: "Karan P.", city: "Hyderabad", product: "Royal Oud", text: "Fast delivery and well packed. Projection is excellent." },
];

export function Reviews() {
  return (
    <section className="mt-20">
      <div className="mb-10 text-center">
        <p className="eyebrow mb-3">Loved by our customers</p>
        <h2 className="font-display text-4xl md:text-5xl">What they say</h2>
        <p className="mt-3 text-gold">★★★★★ <span className="text-sm text-muted-foreground">4.8 average rating</span></p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {REVIEWS.map((r) => (
          <figure key={r.name} className="border border-border bg-card p-6">
            <p className="text-gold" aria-label="5 out of 5 stars">★★★★★</p>
            <blockquote className="mt-3 text-sm leading-relaxed text-foreground/85">“{r.text}”</blockquote>
            <figcaption className="mt-4 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {r.name} · {r.city} · <span className="text-gold">{r.product}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
