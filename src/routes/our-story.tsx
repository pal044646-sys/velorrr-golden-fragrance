import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "Our Story — Ittrafa" },
      { name: "description", content: "Our Story at Ittrafa." },
      { property: "og:title", content: "Our Story — Ittrafa" },
      { property: "og:description", content: "Our Story at Ittrafa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Our Story" />
      <Prose>
        <p>Ittrafa was born from a simple belief: a fragrance should be remembered long after you leave.</p>
      </Prose>
    </div>
  ),
});
