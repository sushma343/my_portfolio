import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { createFirstAdmin, getAdminExists } from "@/lib/auth.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Administrator sign in — Sushma" },
      { name: "description", content: "Sign in to manage the portfolio." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const fetchAdminExists = useServerFn(getAdminExists);
  const setup = useServerFn(createFirstAdmin);
  const status = useQuery({ queryKey: ["admin-exists"], queryFn: () => fetchAdminExists() });

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Already signed in: go straight to the dashboard.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const needsSetup = status.data?.adminExists === false;

  async function signIn() {
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError("Incorrect email or password.");
      return;
    }
    await navigate({ to: "/admin", replace: true });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (mode === "forgot") {
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        setInfo("If this is the administrator's email, a password reset link has been sent.");
      } else if (needsSetup) {
        if (password.length < 10) {
          setError("Use a password of at least 10 characters.");
          return;
        }
        const result = await setup({ data: { email, password } });
        if (!result.ok) {
          setError(result.error);
          void status.refetch();
          return;
        }
        await signIn();
      } else {
        await signIn();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const heading =
    mode === "forgot"
      ? "Reset password"
      : needsSetup
        ? "Create administrator account"
        : "Administrator sign in";

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          Sushma<span className="text-brand">.</span>
        </Link>
        <div className="mt-6 rounded-sm border border-border bg-card p-6">
          <p className="eyebrow text-muted-foreground">Admin</p>
          <h1 className="mt-2 text-xl font-semibold tracking-tight">{heading}</h1>
          {status.isPending ? (
            <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              {needsSetup && mode === "signin" ? (
                <p className="rounded-sm border border-brand/40 bg-accent p-3 text-sm leading-relaxed">
                  First-time setup: choose the email and password you will use to manage this site.
                  This can only be done once.
                </p>
              ) : null}
              <div>
                <Label htmlFor="auth-email">Email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-11"
                />
              </div>
              {mode === "signin" ? (
                <div>
                  <Label htmlFor="auth-password">Password</Label>
                  <Input
                    id="auth-password"
                    type="password"
                    autoComplete={needsSetup ? "new-password" : "current-password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 h-11"
                  />
                  {needsSetup ? (
                    <p className="mt-1.5 text-xs text-muted-foreground">At least 10 characters.</p>
                  ) : null}
                </div>
              ) : null}
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              {info ? (
                <p role="status" className="text-sm text-foreground">
                  {info}
                </p>
              ) : null}
              <Button type="submit" disabled={busy} className="h-11 w-full">
                {busy
                  ? "Please wait…"
                  : mode === "forgot"
                    ? "Send reset link"
                    : needsSetup
                      ? "Create account"
                      : "Sign in"}
              </Button>
              {!needsSetup ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "signin" ? "forgot" : "signin");
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {mode === "signin" ? "Forgot password?" : "Back to sign in"}
                </button>
              ) : null}
            </form>
          )}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          This area is for the site owner. Registration is closed.
        </p>
      </div>
    </main>
  );
}
