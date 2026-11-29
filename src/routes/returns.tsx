import { createFileRoute } from "@tanstack/react-router";
import { DraftNotice, PageHeader, Placeholder, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/returns")({
  head: () => ({
    meta: [
      { title: "Returns and Refunds — Ittrafa" },
      { name: "description", content: "Returns and Refunds at Ittrafa." },
      { property: "og:title", content: "Returns and Refunds — Ittrafa" },
      { property: "og:description", content: "Returns and Refunds at Ittrafa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Returns and Refunds" />
      <Prose>
        <DraftNotice /><p><Placeholder>[Add your return window, eligible conditions and refund timelines.]</Placeholder></p>
      </Prose>
    </div>
  ),
});
