import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export function CustomerAuthForm({ mode }: { mode: "login" | "signup" | "forgot" }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [providers, setProviders] = useState({ google: false, phone: false });
  const [mobile, setMobile] = useState(false);
  const [sent, setSent] = useState("");
  useEffect(() => {
    if (mode === "forgot") return;
    const controller = new AbortController();
    fetch(import.meta.env.VITE_SUPABASE_URL + "/auth/v1/settings", {
      headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((s) => {
        if (s.external) setProviders(s.external);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [mode]);
  async function googleLogin() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/account" },
      });
      if (error) throw error;
    } catch {
      setError("Google sign-in is unavailable. Please use email.");
      setBusy(false);
    }
  }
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
      if (mobile) {
        if (!sent) {
          const phone = "+91" + String(form.get("phone")).trim();
          const { error } = await supabase.auth.signInWithOtp({
            phone,
            options: {
              shouldCreateUser: signup,
              ...(signup ? { data: { full_name: String(form.get("fullName")).trim() } } : {}),
            },
          });
          if (error) throw error;
          setSent(phone);
          setMessage("Enter the code sent to " + phone + ".");
          return;
        }
        const { error } = await supabase.auth.verifyOtp({
          phone: sent,
          token: String(form.get("otp")).trim(),
          type: "sms",
        });
        if (error) throw error;
        await navigate({ to: "/account", replace: true });
        return;
      }
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: new URL("/reset-password", window.location.origin).href,
        });
        if (error) throw error;
        setMessage(
          "If an account exists for this email, check your inbox for a password reset link.",
        );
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
          setMessage(
            "Check your inbox for a confirmation link. If you already have an account, sign in instead.",
          );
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
        {!forgot && (
          <>
            <p className="text-sm text-muted-foreground">
              Track orders and earn a free 30 ml perfume for every ₹5,000 spent on products.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={googleLogin}
              disabled={busy || !providers.google}
            >
              Continue with Google {providers.google ? "" : "· unavailable"}
            </Button>
            <div className="grid grid-cols-2 gap-2">
              {[false, true].map((phone) => (
                <Button
                  key={String(phone)}
                  type="button"
                  variant={phone === mobile ? "default" : "outline"}
                  aria-pressed={phone === mobile}
                  disabled={busy || (phone && !providers.phone)}
                  onClick={() => {
                    setMobile(phone);
                    setSent("");
                    setMessage("");
                    setError("");
                  }}
                >
                  {phone
                    ? providers.phone
                      ? "Phone OTP"
                      : "Phone · unavailable"
                    : "Gmail / Email"}
                </Button>
              ))}
            </div>
          </>
        )}
        {signup && !sent && (
          <label className="grid gap-2 text-sm font-semibold">
            Full name
            <Input name="fullName" autoComplete="name" required maxLength={100} />
          </label>
        )}
        {mobile ? (
          sent ? (
            <>
              <label className="grid gap-2 text-sm font-semibold">
                SMS code
                <Input
                  name="otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6,10}"
                  required
                />
              </label>
              <button
                type="button"
                className="text-sm underline"
                onClick={() => {
                  setSent("");
                  setMessage("");
                  setError("");
                }}
              >
                Change number or resend
              </button>
            </>
          ) : (
            <label className="grid gap-2 text-sm font-semibold">
              Mobile number (+91)
              <Input
                name="phone"
                autoComplete="tel-national"
                type="tel"
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
                placeholder="10-digit mobile number"
              />
            </label>
          )
        ) : (
          <>
            <label className="grid gap-2 text-sm font-semibold">
              Email
              <Input name="email" type="email" autoComplete="email" required maxLength={254} />
            </label>
            {!forgot && (
              <label className="grid gap-2 text-sm font-semibold">
                Password
                <Input
                  name="password"
                  type="password"
                  autoComplete={signup ? "new-password" : "current-password"}
                  required
                  minLength={signup ? 8 : undefined}
                />
              </label>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-sm text-foreground">
            {message}
          </p>
        )}
        <Button disabled={busy}>
          {busy
            ? "Please wait…"
            : mobile
              ? sent
                ? "Verify code"
                : "Send SMS code"
              : forgot
                ? "Send reset link"
                : title}
        </Button>
        <div className="flex flex-wrap gap-4 text-sm text-primary">
          {mode === "login" ? (
            <>
              <Link to="/signup" className="underline">
                Create an account
              </Link>
              <Link to="/forgot-password" className="underline">
                Forgot password?
              </Link>
            </>
          ) : (
            <Link to="/login" className="underline">
              Back to sign in
            </Link>
          )}
        </div>
        {!forgot && (
          <p className="text-xs text-muted-foreground">
            We use your sign-in details and purchases for your profile, tracking and rewards.{" "}
            <Link to="/privacy" className="underline">
              Privacy policy
            </Link>
          </p>
        )}
        <Link to="/order-status" className="text-sm underline">
          Track a guest order
        </Link>
      </form>
    </section>
  );
}
