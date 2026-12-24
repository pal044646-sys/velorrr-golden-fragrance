import { createFileRoute } from "@tanstack/react-router";
import { DraftNotice, PageHeader, Placeholder, Prose } from "@/components/site/PageShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Ittrafa" },
      { name: "description", content: "Privacy Policy at Ittrafa." },
      { property: "og:title", content: "Privacy Policy — Ittrafa" },
      { property: "og:description", content: "Privacy Policy at Ittrafa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="pb-10">
      <PageHeader title="Privacy Policy" />
      <Prose>
        <DraftNotice />
        <p>When you create an account, we store your name and sign-in email or phone number. We link signed-in purchases and guest orders you add to your account for tracking, purchase history and loyalty rewards. A reward ships to the address of the order you select.</p><p>We collect the details you give at checkout (name, email, phone and address) to process and deliver your order. Payments are handled by Razorpay; we do not store card details.</p><p><Placeholder>[Add data retention, contact and grievance officer details.]</Placeholder></p>
      </Prose>
    </div>
  ),
});
