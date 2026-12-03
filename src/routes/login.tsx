import { createFileRoute } from "@tanstack/react-router";
import { CustomerAuthForm } from "@/components/site/CustomerAuthForm";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in | Ittrafa" }] }),
  component: () => <CustomerAuthForm mode="login" />,
});
