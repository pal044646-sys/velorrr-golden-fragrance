import { createFileRoute } from "@tanstack/react-router";
import { DraftNotice, PageHeader, Placeholder, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms and Conditions — VELORRR" },
      { name: "description", content: "Terms and Conditions at VELORRR." },
      { property: "og:title", content: "Terms and Conditions — VELORRR" },
      { property: "og:description", content: "Terms and Conditions at VELORRR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Terms and Conditions" />
      <Prose>
        <DraftNotice /><p><Placeholder>[Add your terms of sale, pricing, liability and governing law.]</Placeholder></p>
      </Prose>
    </div>
  ),
});
