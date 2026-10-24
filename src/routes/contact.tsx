import { createFileRoute } from "@tanstack/react-router";
import { DraftNotice, PageHeader, Placeholder, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — VELORRR" },
      { name: "description", content: "Contact at VELORRR." },
      { property: "og:title", content: "Contact — VELORRR" },
      { property: "og:description", content: "Contact at VELORRR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Contact" />
      <Prose>
        <p>We would love to hear from you. Our support details are listed in the footer of every page.</p><p><Placeholder>[Add support email, phone, address and hours in the store settings.]</Placeholder></p>
      </Prose>
    </div>
  ),
});
