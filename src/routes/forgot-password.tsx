import { createFileRoute } from "@tanstack/react-router";
import { CustomerAuthForm } from "@/components/site/CustomerAuthForm";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password | Ittrafa" }] }),
  component: () => <CustomerAuthForm mode="forgot" />,
});
