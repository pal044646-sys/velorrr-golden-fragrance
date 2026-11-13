import { createFileRoute } from "@tanstack/react-router";
import { DraftNotice, PageHeader, Placeholder, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQs — VELORRR" },
      { name: "description", content: "FAQs at VELORRR." },
      { property: "og:title", content: "FAQs — VELORRR" },
      { property: "og:description", content: "FAQs at VELORRR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="FAQs" />
      <Prose>
        <DraftNotice /><h2>How do I check my order?</h2><p>Use the Order status page with your order number and the private access code shown after checkout.</p><h2>Which payment methods do you accept?</h2><p>UPI, cards and net banking through Razorpay, subject to availability.</p><h2>How long does delivery take?</h2><p><Placeholder>[Add your delivery timelines.]</Placeholder></p>
      </Prose>
    </div>
  ),
});
