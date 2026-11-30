import { createFileRoute } from "@tanstack/react-router";
import { FaqList } from "@/components/site/FaqList";
import { PageHeader } from "@/components/site/PageShell";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQs — Ittrafa" },
      { name: "description", content: "FAQs at Ittrafa." },
      { property: "og:title", content: "FAQs — Ittrafa" },
      { property: "og:description", content: "FAQs at Ittrafa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="FAQs" />
      <div className="mx-auto max-w-3xl px-5">
        <FaqList />
      </div>
    </div>
  ),
});
