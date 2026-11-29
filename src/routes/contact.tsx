import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Ittrafa" },
      { name: "description", content: "Contact at Ittrafa." },
      { property: "og:title", content: "Contact — Ittrafa" },
      { property: "og:description", content: "Contact at Ittrafa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Contact" />
      <Prose>
        <p>For questions about fragrances or an order, <Link to="/support" className="underline">contact Ittrafa support</Link>.</p>
      </Prose>
    </div>
  ),
});
