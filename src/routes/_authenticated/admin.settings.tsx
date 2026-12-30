import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { adminUpdateSettings } from "@/lib/admin.functions";
import { settingsInputSchema } from "@/lib/portfolio";
import { adminSettingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  // No cached copy: the page waits for the latest saved data before showing the form.
  gcTime: 0,
  loader: ({ context }) => context.queryClient.fetchQuery(adminSettingsQuery),
  component: SettingsPage,
});

function SettingsPage() {
  const { data: settings } = useSuspenseQuery(adminSettingsQuery);
  const { userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const update = useServerFn(adminUpdateSettings);

  const [email, setEmail] = useState(settings.contact_email ?? "");
  const [github, setGithub] = useState(settings.github_url ?? "");
  const [contactError, setContactError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: update,
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Settings saved");
    },
    onError: () => toast.error("Settings could not be saved"),
  });

  function saveContact(e: FormEvent) {
    e.preventDefault();
    const parsed = settingsInputSchema.safeParse({
      contact_email: email.trim(),
      github_url: github,
    });
    if (!parsed.success) {
      setContactError(parsed.error.issues[0]?.message ?? "Please check the values.");
      return;
    }
    setContactError(null);
    mutation.mutate({ data: parsed.data });
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 10) {
      setPasswordError("Use a new password of at least 10 characters.");
      return;
    }
    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
      current_password: currentPassword,
    });
    setSavingPassword(false);
    if (error) {
      setPasswordError(error.message);
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    toast.success("Password changed");
  }

  return (
    <>
      <AdminHeader
        title="Settings"
        description="Contact details shown on the site, and your account."
      />

      <form
        onSubmit={saveContact}
        className="space-y-4 rounded-sm border border-border bg-card p-5"
      >
        <h2 className="font-medium">Public contact details</h2>
        <div>
          <Label htmlFor="s-email">Contact email</Label>
          <Input
            id="s-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5"
          />
          <p className="mt-1 text-xs text-muted-foreground">Leave empty to hide the email link.</p>
        </div>
        <div>
          <Label htmlFor="s-github">GitHub profile link</Label>
          <Input
            id="s-github"
            type="url"
            value={github}
            onChange={(e) => setGithub(e.target.value)}
            className="mt-1.5"
          />
          <p className="mt-1 text-xs text-muted-foreground">Leave empty to hide the GitHub link.</p>
        </div>
        {contactError ? (
          <p role="alert" className="text-sm text-destructive">
            {contactError}
          </p>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Save contact details"}
        </Button>
      </form>

      <form
        onSubmit={savePassword}
        className="mt-6 space-y-4 rounded-sm border border-border bg-card p-5"
      >
        <h2 className="font-medium">Account</h2>
        <p className="text-sm text-muted-foreground">
          Signed in as <span className="font-mono text-foreground">{userEmail}</span>
        </p>
        <div>
          <Label htmlFor="s-current">Current password</Label>
          <Input
            id="s-current"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="s-new">New password</Label>
          <Input
            id="s-new"
            type="password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1.5"
          />
        </div>
        {passwordError ? (
          <p role="alert" className="text-sm text-destructive">
            {passwordError}
          </p>
        ) : null}
        <Button type="submit" disabled={savingPassword}>
          {savingPassword ? "Saving…" : "Change password"}
        </Button>
      </form>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Name, skills, education and the About text live in one content file in the code
        (src/content/site.ts). Ask in chat to change them.
      </p>
    </>
  );
}
