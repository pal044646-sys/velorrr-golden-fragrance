import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export function CustomerAuthForm({ mode }: { mode: "login" | "signup" | "forgot" }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const signup = mode === "signup";
  const forgot = mode === "forgot";
  const title = signup ? "Create an account" : forgot ? "Reset your password" : "Sign in";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: new URL("/reset-password", window.location.origin).href,
        });
        if (error) throw error;
        setMessage("If an account exists for this email, check your inbox for a password reset link.");
        return;
      }
      if (signup) {
        const fullName = String(form.get("fullName")).trim();
        if (!fullName) {
          setError("Enter your name.");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: new URL("/account", window.location.origin).href,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setMessage("Check your inbox for a confirmation link. If you already have an account, sign in instead.");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await navigate({ to: "/account", replace: true });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pb-12">
      <PageHeader title={title} />
      <form onSubmit={submit} className="mx-auto grid max-w-md gap-4 px-5">
        {signup && (
          <label className="grid gap-2 text-sm font-semibold">
            Full name
            <Input name="fullName" autoComplete="name" required maxLength={100} />
          </label>
        )}
        <label className="grid gap-2 text-sm font-semibold">
          Email
          <Input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        {!forgot && (
          <label className="grid gap-2 text-sm font-semibold">
            Password
            <Input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={signup ? 8 : undefined} />
          </label>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {message && <p role="status" className="text-sm text-foreground">{message}</p>}
        <Button disabled={busy}>{busy ? "Please wait…" : forgot ? "Send reset link" : title}</Button>
        <div className="flex flex-wrap gap-4 text-sm text-primary">
          {mode === "login" ? (
            <>
              <Link to="/signup" className="underline">Create an account</Link>
              <Link to="/forgot-password" className="underline">Forgot password?</Link>
            </>
          ) : <Link to="/login" className="underline">Back to sign in</Link>}
        </div>
      </form>
    </section>
  );
}
