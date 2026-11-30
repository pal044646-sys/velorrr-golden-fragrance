import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Prose } from "@/components/site/PageShell";

const title = "Perfume Gifts for Men, Women & Family | Ittrafa";
const description =
  "Find an Ittrafa perfume gift for him, her, a partner, a sibling or family. Explore oud, floral and fresh fragrances and Indian perfume gift sets.";

export const Route = createFileRoute("/perfume-gifts")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
    ],
  }),
  component: PerfumeGifts,
});

function PerfumeGifts() {
  return (
    <div className="pb-12 [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
      <PageHeader
        title="Perfume gifts for men, women and family"
        intro="Choose an Ittrafa fragrance by the notes they already enjoy, or give them a set to discover at home."
      />
      <Prose>
        <section className="space-y-2">
          <h2>Perfume gifts for men</h2>
          <p>
            For a boyfriend, husband or brother who likes warm, woody scents, try{" "}
            <Link to="/product/$slug" params={{ slug: "royal-oud" }}>Royal Oud</Link>{" "}
            with oud, amber and sandalwood.{" "}
            <Link to="/product/$slug" params={{ slug: "midnight-noir" }}>Midnight Noir</Link>{" "}
            pairs black pepper with vanilla and woods for evenings.{" "}
            <Link to="/product/$slug" params={{ slug: "ocean-veil" }}>Ocean Veil</Link>{" "}
            is a fresh citrus and marine option for everyday wear.
          </p>
        </section>
        <section className="space-y-2">
          <h2>Perfume gifts for women</h2>
          <p>
            For a girlfriend, wife or sister who wears florals,{" "}
            <Link to="/product/$slug" params={{ slug: "velvet-rose" }}>Velvet Rose</Link>{" "}
            pairs rose and peony with soft musk. For someone who prefers a bright daytime scent,{" "}
            <Link to="/product/$slug" params={{ slug: "golden-aura" }}>Golden Aura</Link>{" "}
            brings together bergamot, orange blossom and amber.
          </p>
        </section>
        <section className="space-y-2">
          <h2>Family perfume gift sets</h2>
          <p>
            The Trial Pack includes all five Ittrafa fragrances in 10 ml sprays, so everyone can
            try a different scent. The 30 ml Combo Box brings together Velvet Rose, Royal Oud and
            Midnight Noir in three 30 ml bottles.{" "}
            <Link to="/offers">Shop the perfume gift sets</Link>.
          </p>
        </section>
        <section className="space-y-2">
          <h2>How to choose the best perfume to gift</h2>
          <p>
            Start with a scent they already wear. Choose rose and musk for floral tastes, citrus
            and marine notes for fresh tastes, or oud and amber for warmer tastes. If your
            Dubai perfume search is about a warm oud scent, Royal Oud is the woody option in
            Ittrafa’s Indian perfume collection.
          </p>
        </section>
        <section lang="hi" className="space-y-2">
          <h2>इत्राफा परफ्यूम गिफ्ट</h2>
          <p>
            बॉयफ्रेंड, गर्लफ्रेंड, भाई या बहन के लिए इत्र या परफ्यूम ढूँढ रहे हैं? ऊद और ऐम्बर
            की गर्म खुशबू के लिए Royal Oud देखें, गुलाब और मस्क के लिए Velvet Rose, और ताज़ी
            समुद्री खुशबू के लिए Ocean Veil। परिवार के लिए पाँच खुशबुओं वाला{" "}
            <Link to="/offers">ट्रायल पैक</Link> भी है।
          </p>
        </section>
        <section className="space-y-2">
          <h2>How do you spell Ittrafa?</h2>
          <p>
            The name on our bottles is Ittrafa, written <span lang="hi">इत्राफा</span> in
            Hindi. If you searched for Itrafa, Itra or Faydrafa perfume, you can find our five
            scents in the <Link to="/shop">Ittrafa fragrance collection</Link>.
          </p>
        </section>
      </Prose>
    </div>
  );
}
