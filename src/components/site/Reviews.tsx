import { useEffect, useState } from "react";
import { toast } from "sonner";
import { listReviews, submitReview } from "@/lib/store.functions";

type Review = { id: string; name: string; city: string | null; product: string | null; rating: number; text: string };

const SEED: Review[] = [
  { id: "s1", name: "Ananya S.", city: "Mumbai", product: "Royal Oud", rating: 5, text: "Lasts all day and I get compliments every time. Feels far more expensive than it is." },
  { id: "s2", name: "Rahul M.", city: "Delhi", product: "Midnight Noir", rating: 5, text: "My go-to evening scent. Deep, smoky and very classy." },
  { id: "s3", name: "Priya K.", city: "Bengaluru", product: "Velvet Rose", rating: 5, text: "Soft, elegant rose — not overpowering at all. The packaging is beautiful too." },
  { id: "s4", name: "Arjun T.", city: "Pune", product: "Ocean Veil", rating: 5, text: "Fresh and clean, perfect for office and the summer heat." },
  { id: "s5", name: "Sneha R.", city: "Jaipur", product: "Golden Aura", rating: 5, text: "Bought the full collection combo — amazing value, and Golden Aura is my favourite." },
];

const PRODUCTS = ["Royal Oud", "Velvet Rose", "Midnight Noir", "Golden Aura", "Ocean Veil"];

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export function Reviews() {
  const [reviews, setReviews] = useState<Review[]>(SEED);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try { const data = await listReviews(); setReviews([...(data as Review[]), ...SEED]); } catch { /* keep seed */ }
  };
  useEffect(() => {
    void load();
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const text = String(f.get("text") || "").trim();
    if (!name || text.length < 5) { toast.error("Please add your name and a short review."); return; }
    setBusy(true);
    let ok = false;
    try { ok = (await submitReview({ data: {
      name: name.slice(0, 60),
      city: String(f.get("city") || "").trim().slice(0, 60) || null,
      product: (String(f.get("product") || "") || null) as never,
      rating,
      text: text.slice(0, 600),
    } })).ok; } catch { ok = false; }
    setBusy(false);
    if (!ok) { toast.error("Couldn't post your review. Please try again."); return; }
    toast.success("Thank you for your review!");
    e.currentTarget?.reset?.();
    setOpen(false);
    load();
  };

  const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
  const input = "w-full border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-highlight focus:outline-none";

  return (
    <section className="light-surface bg-background px-5 py-8 text-left text-foreground md:px-8 md:py-12">
      <div className="mb-6 text-center">
        <p className="eyebrow mb-3">Loved by our customers</p>
        <h2 className="font-display text-3xl text-primary md:text-5xl">What they say</h2>
        <p className="mt-2 text-highlight">★★★★★ <span className="text-sm text-muted-foreground">{avg} from {reviews.length} reviews</span></p>
      </div>

      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-0 md:px-0">
        {reviews.map((r) => (
          <figure key={r.id} className="w-[72%] shrink-0 snap-start border border-border bg-card p-4 sm:w-64">
            <p className="text-sm text-highlight" aria-label={`${r.rating} out of 5 stars`}>{stars(r.rating)}</p>
            <blockquote className="mt-2 line-clamp-4 text-[13px] leading-relaxed text-foreground/85">“{r.text}”</blockquote>
            <figcaption className="mt-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {r.name}{r.city ? ` · ${r.city}` : ""}{r.product && <> · <span className="text-highlight">{r.product}</span></>}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-4 text-center">
        {!open ? (
          <button onClick={() => setOpen(true)} className="border border-highlight px-6 py-3 text-[11px] uppercase tracking-[0.25em] text-highlight hover:bg-primary hover:text-primary-foreground">
            Write a review
          </button>
        ) : (
          <form onSubmit={submit} className="mx-auto max-w-md space-y-3 border border-border bg-card p-5 text-left">
            <p className="font-display text-2xl text-primary">Share your experience</p>
            <div className="flex gap-1 text-2xl text-highlight" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} aria-label={`${n} stars`} onClick={() => setRating(n)}>{n <= rating ? "★" : "☆"}</button>
              ))}
            </div>
            <input name="name" required maxLength={60} placeholder="Your name" className={input} />
            <input name="city" maxLength={60} placeholder="City (optional)" className={input} />
            <select name="product" className={input} defaultValue="">
              <option value="">Which fragrance?</option>
              {PRODUCTS.map((p) => <option key={p}>{p}</option>)}
            </select>
            <textarea name="text" required minLength={5} maxLength={600} rows={4} placeholder="Your review" className={input} />
            <div className="flex gap-2">
              <button disabled={busy} className="flex-1 bg-primary py-3 text-[11px] uppercase tracking-[0.25em] text-primary-foreground disabled:opacity-60">
                {busy ? "Posting…" : "Post review"}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="border border-border px-4 text-xs text-muted-foreground">Cancel</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
