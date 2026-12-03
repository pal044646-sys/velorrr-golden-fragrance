import { createFileRoute } from "@tanstack/react-router";
import { CustomerAuthForm } from "@/components/site/CustomerAuthForm";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create an account | Ittrafa" }] }),
  component: () => <CustomerAuthForm mode="signup" />,
});
