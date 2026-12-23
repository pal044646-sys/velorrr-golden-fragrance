import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

const questions = [
  {
    question: "What’s the difference between the Combo Pack and the Duo Pack?",
    answer: (
      <>
        Choose three 30 ml fragrances for ₹900 with the 3-in-1 Combo Pack or two different
        full-size fragrances for ₹1,499 with the Duo Pack.{" "}
        <Link to="/offers" className="font-semibold text-primary underline">Shop both packs</Link>.
      </>
    ),
  },
  {
    question: "How do I track an order?",
    answer: (
      <>
        Open the{" "}
        <Link to="/order-status" className="font-semibold text-primary underline">
          order status page
        </Link>{" "}
        with your order number and the private access code shown after checkout.
      </>
    ),
  },
  {
    question: "Where can I check shipping costs and timing?",
    answer: (
      <>
        Shipping costs appear at checkout. See the{" "}
        <Link to="/shipping-policy" className="font-semibold text-primary underline">
          shipping policy
        </Link>{" "}
        or{" "}
        <Link to="/support" className="font-semibold text-primary underline">
          contact support
        </Link>{" "}
        for delivery questions.
      </>
    ),
  },
  {
    question: "Where can I read the returns policy?",
    answer: (
      <>
        Read the{" "}
        <Link to="/returns" className="font-semibold text-primary underline">
          returns and refunds policy
        </Link>{" "}
        for details, or contact support for help with a specific order.
      </>
    ),
  },
  {
    question: "Which payment methods can I use?",
    answer: "You can use UPI, cards and net banking through Razorpay, subject to availability.",
  },
];

export function FaqList() {
  return (
    <div className="divide-y divide-border border-y border-border">
      {questions.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-bold text-foreground sm:text-base [&::-webkit-details-marker]:hidden">
            {question}
            <Plus
              aria-hidden="true"
              className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45"
            />
          </summary>
          <p className="max-w-prose pb-4 pr-7 text-sm leading-relaxed text-muted-foreground">
            {answer}
          </p>
        </details>
      ))}
    </div>
  );
}
