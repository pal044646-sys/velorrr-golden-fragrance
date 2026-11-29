import { createFileRoute } from "@tanstack/react-router";
import { DraftNotice, PageHeader, Placeholder, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/shipping-policy")({
  head: () => ({
    meta: [
      { title: "Shipping Policy — Ittrafa" },
      { name: "description", content: "Shipping Policy at Ittrafa." },
      { property: "og:title", content: "Shipping Policy — Ittrafa" },
      { property: "og:description", content: "Shipping Policy at Ittrafa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Shipping Policy" />
      <Prose>
        <DraftNotice /><p>Shipping charges are shown in your bag before payment.</p><p><Placeholder>[Add serviceable areas, couriers and dispatch times.]</Placeholder></p>
      </Prose>
    </div>
  ),
});
