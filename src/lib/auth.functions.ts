import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** True once an administrator exists; the first-time setup form is only offered before that. */
export const getAdminExists = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin
    .from("user_roles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");
  if (error) {
    console.error("[auth] admin lookup failed", error.message);
    // Fail closed: never offer setup when the check itself failed.
    return { adminExists: true };
  }
  return { adminExists: (count ?? 0) > 0 };
});

/**
 * One-time setup: creates the single administrator account. Refuses once an
 * administrator exists, and public sign-up is disabled, so nobody else can register.
 */
export const createFirstAdmin = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        email: z.email().max(255),
        password: z.string().min(10, "Use at least 10 characters").max(72),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count, error: countError } = await supabaseAdmin
      .from("user_roles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if (countError) return { ok: false as const, error: "Setup is unavailable right now." };
    if ((count ?? 0) > 0) {
      return { ok: false as const, error: "An administrator already exists. Please sign in." };
    }
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    });
    if (error || !created.user) {
      console.error("[auth] admin creation failed", error?.message);
      return {
        ok: false as const,
        error: error?.message ?? "The account could not be created.",
      };
    }
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: created.user.id, role: "admin" });
    if (roleError) {
      console.error("[auth] role assignment failed", roleError.message);
      return {
        ok: false as const,
        error: "The account was created but could not be made administrator.",
      };
    }
    return { ok: true as const };
  });
