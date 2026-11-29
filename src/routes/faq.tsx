import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Prose } from "@/components/site/PageShell";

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
      <Prose>
        <h2>How do I check my order?</h2><p>Use the Order status page with your order number and the private access code shown after checkout.</p><h2>Which payment methods do you accept?</h2><p>UPI, cards and net banking through Razorpay, subject to availability.</p><h2>How long does delivery take?</h2><p>For help with delivery timing, <Link to="/support" className="underline">contact support</Link>. If you already have an order, have your order number and private access code ready.</p>
      </Prose>
    </div>
  ),
});
