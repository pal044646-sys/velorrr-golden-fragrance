import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useCustomerSession } from "@/lib/customer-session";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password | Ittrafa" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const user = useCustomerSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    setBusy(true);
    setError("");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await navigate({ to: "/account", replace: true });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pb-12">
      <PageHeader title="Set a new password" />
      <div className="mx-auto max-w-md px-5">
        {user === undefined ? <p role="status">Checking your link…</p> : user ? (
          <form onSubmit={submit} className="grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">
              New password
              <Input name="password" type="password" autoComplete="new-password" minLength={8} required />
            </label>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button disabled={busy}>{busy ? "Saving…" : "Save password"}</Button>
          </form>
        ) : <Link to="/forgot-password" className="text-primary underline">Request a new password reset link</Link>}
      </div>
    </section>
  );
}
