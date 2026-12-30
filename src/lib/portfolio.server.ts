import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { curatedProjects } from "@/content/projects";
import { person } from "@/content/site";
import {
  COVER_STYLES,
  metricSchema,
  screenshotSchema,
  sectionSchema,
  type Project,
  type ProjectInput,
  type SiteSettings,
} from "./portfolio";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];

export function isBackendConfigured(): boolean {
  return Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_PUBLISHABLE_KEY"]);
}

/** Read-only client for public pages: row-level security limits it to published content. */
export function publicClient(): SupabaseClient<Database> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const coverSchema = z.enum(COVER_STYLES).catch("grid");

export function rowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    short_description: row.short_description,
    full_description: row.full_description,
    category: row.category,
    technologies: row.technologies,
    thumbnail_url: row.thumbnail_url ?? "",
    cover_style: coverSchema.parse(row.cover_style),
    github_url: row.github_url ?? "",
    demo_url: row.demo_url ?? "",
    project_status: row.project_status,
    is_published: row.is_published,
    is_featured: row.is_featured,
    display_order: row.display_order,
    notice: row.notice ?? "",
    workflow_steps: row.workflow_steps,
    sections: z.array(sectionSchema).catch([]).parse(row.sections),
    metrics: z.array(metricSchema).catch([]).parse(row.metrics),
    screenshots: z.array(screenshotSchema).catch([]).parse(row.screenshots),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function inputToRow(input: ProjectInput) {
  return {
    ...input,
    thumbnail_url: input.thumbnail_url || null,
    github_url: input.github_url || null,
    demo_url: input.demo_url || null,
    notice: input.notice.trim() || null,
  };
}

/** Static fallback: the site works without Supabase, using curated project content. */
export async function fetchPublishedProjects(): Promise<Project[]> {
  if (!isBackendConfigured()) return curatedProjects;
  const { data, error } = await publicClient()
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[projects] load failed", error.message);
    throw new Error("Could not load projects");
  }
  return data.map(rowToProject);
}

export async function fetchSiteSettings(client?: SupabaseClient<Database>): Promise<SiteSettings> {
  if (!isBackendConfigured()) {
    return {
      contact_email: person.email,
      github_url: person.github,
      resume: { file_name: "Sushma_Karki_CV.pdf", updated_at: "2026-12-30T00:00:00.000Z" },
    };
  }
  const supabase = client ?? publicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("contact_email, github_url, resume_path, resume_file_name, resume_updated_at")
    .maybeSingle();
  if (error) {
    console.error("[settings] load failed", error.message);
    throw new Error("Could not load site settings");
  }
  return {
    contact_email: data?.contact_email ?? null,
    github_url: data?.github_url ?? null,
    resume: data?.resume_path
      ? { file_name: data.resume_file_name ?? "resume.pdf", updated_at: data.resume_updated_at }
      : null,
  };
}

export async function assertAdmin(client: SupabaseClient<Database>, userId: string): Promise<void> {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Forbidden: administrator access required");
}
