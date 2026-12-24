import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { CustomerAuthForm } from "@/components/site/CustomerAuthForm";
import { OrderHistory } from "@/components/site/OrderHistory";
import { PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useCustomerSession } from "@/lib/customer-session";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My account | Ittrafa" }] }),
  component: Account,
});

function Account() {
  const user = useCustomerSession();
  if (user === null) return <CustomerAuthForm mode="login" />;
  return (
    <section className="pb-12">
      <PageHeader title="My account" />
      <div className="mx-auto max-w-xl space-y-4 px-5">
        {user === undefined ? (
          <p role="status">Checking your session…</p>
        ) : (
          <Profile key={user.id} user={user} />
        )}
      </div>
    </section>
  );
}

function Profile({ user }: { user: User }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const name = typeof user.user_metadata.full_name === "string" ? user.user_metadata.full_name : "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const fullName = String(form.get("fullName")).trim();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (action !== "signout" && !fullName) {
        setError("Enter your name.");
        return;
      }
      const { error } =
        action === "signout"
          ? await supabase.auth.signOut({ scope: "local" })
          : await supabase.auth.updateUser({ data: { full_name: fullName } });
      if (error) throw error;
      setMessage("Profile saved.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="font-display text-2xl font-bold">Profile</h2>
      <form onSubmit={submit} className="grid gap-4">
        <label className="grid gap-2 text-sm font-semibold">
          Full name
          <Input name="fullName" defaultValue={name} autoComplete="name" required maxLength={100} />
        </label>
        <div className="text-sm">
          <span className="font-semibold">{user.email ? "Email" : "Phone"}</span>
          <p>{user.email || user.phone}</p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button disabled={busy}>Save profile</Button>
          <Button disabled={busy} variant="outline" type="submit" value="signout" formNoValidate>
            Sign out
          </Button>
        </div>
      </form>
      <Link to="/order-status" className="inline-block text-sm text-primary underline">
        Track an order
      </Link>
      <OrderHistory />
    </>
  );
}
