import { createFileRoute } from "@tanstack/react-router";
import { DraftNotice, PageHeader, Placeholder, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "Our Story — VELORRR" },
      { name: "description", content: "Our Story at VELORRR." },
      { property: "og:title", content: "Our Story — VELORRR" },
      { property: "og:description", content: "Our Story at VELORRR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Our Story" />
      <Prose>
        <p>VELORRR was born from a simple belief: a fragrance should be remembered long after you leave.</p><p><Placeholder>[Add your founding story, values and craft here.]</Placeholder></p>
      </Prose>
    </div>
  ),
});
