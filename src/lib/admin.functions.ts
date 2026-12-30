import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PROJECT_STATUSES, projectInputSchema, settingsInputSchema } from "./portfolio";
import { assertAdmin, fetchSiteSettings, inputToRow, rowToProject } from "./portfolio.server";

/** Every function here re-checks the administrator role on the server. */

const idInput = (d: unknown) => z.object({ id: z.uuid() }).parse(d);
const MEDIA_PATH = /^[A-Za-z0-9_-]+\.(png|jpe?g|webp)$/;
const RESUME_PATH = /^[A-Za-z0-9_-]+\.pdf$/;

export const checkAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: data === true };
  });

export const adminListProjects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw new Error("Could not load projects");
    return data.map(rowToProject);
  });

export const adminGetProject = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("projects")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("Could not load the project");
    return row ? rowToProject(row) : null;
  });

export const adminSaveProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid().nullable(), input: projectInputSchema }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const row = inputToRow(data.input);
    const result = data.id
      ? await context.supabase
          .from("projects")
          .update(row)
          .eq("id", data.id)
          .select("id")
          .maybeSingle()
      : await context.supabase.from("projects").insert(row).select("id").maybeSingle();
    if (result.error) {
      if (result.error.code === "23505") {
        return { ok: false as const, error: "Another project already uses this URL slug." };
      }
      console.error("[admin] save project failed", result.error.message);
      return { ok: false as const, error: "The project could not be saved." };
    }
    if (!result.data) return { ok: false as const, error: "This project no longer exists." };
    return { ok: true as const, id: result.data.id };
  });

export const adminPatchProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.uuid(),
        is_published: z.boolean().optional(),
        is_featured: z.boolean().optional(),
        project_status: z.enum(PROJECT_STATUSES).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const patch = {
      ...(data.is_published !== undefined ? { is_published: data.is_published } : {}),
      ...(data.is_featured !== undefined ? { is_featured: data.is_featured } : {}),
      ...(data.project_status !== undefined ? { project_status: data.project_status } : {}),
    };
    const { error } = await context.supabase.from("projects").update(patch).eq("id", data.id);
    if (error) throw new Error("The project could not be updated");
    return { ok: true as const };
  });

export const adminDeleteProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: row } = await context.supabase
      .from("projects")
      .select("thumbnail_url, screenshots")
      .eq("id", data.id)
      .maybeSingle();
    const { error } = await context.supabase.from("projects").delete().eq("id", data.id);
    if (error) throw new Error("The project could not be deleted");
    // Remove the project's uploaded images as well.
    if (row) {
      const project = rowToProject({ ...EMPTY_ROW, ...row });
      const paths = [project.thumbnail_url, ...project.screenshots.map((s) => s.url)]
        .map((u) => u.split("/").pop() ?? "")
        .filter((p) => MEDIA_PATH.test(p));
      if (paths.length > 0) await context.supabase.storage.from("project-media").remove(paths);
    }
    return { ok: true as const };
  });

const EMPTY_ROW = {
  id: "",
  title: "",
  slug: "",
  short_description: "",
  full_description: "",
  category: "",
  technologies: [],
  thumbnail_url: null,
  cover_style: "grid",
  github_url: null,
  demo_url: null,
  project_status: "planning" as const,
  is_published: false,
  is_featured: false,
  display_order: 0,
  notice: null,
  workflow_steps: [],
  sections: [],
  metrics: [],
  screenshots: [],
  created_at: "",
  updated_at: "",
};

export const adminGetOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const [projects, messages, settings] = await Promise.all([
      context.supabase
        .from("projects")
        .select("id, title, is_published, is_featured, project_status, updated_at")
        .order("updated_at", { ascending: false }),
      context.supabase.from("contact_messages").select("id", { count: "exact", head: true }),
      fetchSiteSettings(context.supabase),
    ]);
    if (projects.error) throw new Error("Could not load the overview");
    return {
      projects: projects.data,
      messageCount: messages.count ?? 0,
      settings,
    };
  });

export const adminListMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("contact_messages")
      .select("id, name, email, subject, message, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error("Could not load messages");
    return data;
  });

export const adminDeleteMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("contact_messages").delete().eq("id", data.id);
    if (error) throw new Error("The message could not be deleted");
    return { ok: true as const };
  });

export const adminGetSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    return fetchSiteSettings(context.supabase);
  });

export const adminUpdateSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => settingsInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("site_settings")
      .update({
        contact_email: data.contact_email || null,
        github_url: data.github_url || null,
      })
      .eq("id", true);
    if (error) throw new Error("Settings could not be saved");
    return { ok: true as const };
  });

/** Points the site at a newly uploaded resume (or clears it) and removes the old file. */
export const adminSetResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        file: z
          .object({
            path: z.string().regex(RESUME_PATH),
            name: z.string().trim().min(1).max(150),
          })
          .nullable(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: current } = await context.supabase
      .from("site_settings")
      .select("resume_path")
      .maybeSingle();
    if (data.file) {
      // Make sure the uploaded file really exists before publishing it.
      const { data: found } = await context.supabase.storage
        .from("resume")
        .list("", { search: data.file.path });
      if (!found?.some((f) => f.name === data.file?.path)) {
        return { ok: false as const, error: "The uploaded file was not found. Please try again." };
      }
    }
    const { error } = await context.supabase
      .from("site_settings")
      .update({
        resume_path: data.file?.path ?? null,
        resume_file_name: data.file?.name ?? null,
        resume_updated_at: data.file ? new Date().toISOString() : null,
      })
      .eq("id", true);
    if (error) return { ok: false as const, error: "The resume could not be saved." };
    const old = current?.resume_path;
    if (old && old !== data.file?.path) await context.supabase.storage.from("resume").remove([old]);
    return { ok: true as const };
  });
