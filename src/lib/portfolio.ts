import { z } from "zod";

/** Shared, browser-safe types and validation for portfolio data. */

export const PROJECT_STATUSES = ["planning", "in_progress", "completed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export const STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: "Planning",
  in_progress: "In Progress",
  completed: "Completed",
};

export const COVER_STYLES = ["retrieval", "tokens", "grid"] as const;
export type CoverStyle = (typeof COVER_STYLES)[number];
export const COVER_LABELS: Record<CoverStyle, string> = {
  retrieval: "Retrieval (points and links)",
  tokens: "Text tokens",
  grid: "Plain grid",
};

export const MEDIA_PREFIX = "/api/public/media/";
const MEDIA_URL = /^\/api\/public\/media\/[A-Za-z0-9_-]+\.(png|jpe?g|webp)$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const optionalLink = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || /^https?:\/\/\S+$/i.test(v),
    "Enter a full link starting with https://",
  );
const optionalMedia = z
  .string()
  .refine((v) => v === "" || MEDIA_URL.test(v), "Upload the image again");

export const sectionSchema = z.object({
  title: z.string().trim().min(1, "Section needs a title").max(120),
  body: z.string().max(20000),
});
export const metricSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(80),
});
export const screenshotSchema = z.object({
  url: z.string().regex(MEDIA_URL),
  caption: z.string().max(200),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .min(1, "URL slug is required")
    .max(120)
    .regex(SLUG, "Use lowercase letters, numbers and dashes only"),
  short_description: z.string().trim().max(400),
  full_description: z.string().max(20000),
  category: z.string().trim().max(120),
  technologies: z.array(z.string().trim().min(1).max(40)).max(30),
  thumbnail_url: optionalMedia,
  cover_style: z.enum(COVER_STYLES),
  github_url: optionalLink,
  demo_url: optionalLink,
  project_status: z.enum(PROJECT_STATUSES),
  is_published: z.boolean(),
  is_featured: z.boolean(),
  display_order: z.number().int().min(0).max(9999),
  notice: z.string().max(2000),
  workflow_steps: z.array(z.string().trim().min(1).max(80)).max(30),
  sections: z.array(sectionSchema).max(40),
  metrics: z.array(metricSchema).max(30),
  screenshots: z.array(screenshotSchema).max(30),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
export type ProjectSection = z.infer<typeof sectionSchema>;
export type ProjectMetric = z.infer<typeof metricSchema>;
export type ProjectScreenshot = z.infer<typeof screenshotSchema>;
export type Project = ProjectInput & { id: string; created_at: string; updated_at: string };
export type ProjectLink = { slug: string; title: string };

export const emptyProject: ProjectInput = {
  title: "",
  slug: "",
  short_description: "",
  full_description: "",
  category: "",
  technologies: [],
  thumbnail_url: "",
  cover_style: "grid",
  github_url: "",
  demo_url: "",
  project_status: "planning",
  is_published: false,
  is_featured: false,
  display_order: 0,
  notice: "",
  workflow_steps: [],
  sections: [],
  metrics: [],
  screenshots: [],
};

/** Section titles offered when starting a new project; empty ones stay hidden publicly. */
export const SUGGESTED_SECTIONS = [
  "Problem Statement",
  "Motivation",
  "Objectives",
  "Dataset Information",
  "Methodology",
  "System Architecture",
  "Implementation",
  "Model Architecture",
  "Evaluation Methodology",
  "Results and Findings",
  "Challenges",
  "Future Improvements",
];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

/** Sections with no written content are never shown on the public site. */
export function visibleSections(sections: ProjectSection[]): ProjectSection[] {
  return sections.filter((s) => s.body.trim() !== "");
}

/** Visitors must spend at least this long on the form; faster submissions are treated as bots. */
export const MIN_FORM_MS = 1500;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.email("Please enter a valid email address").max(255),
  subject: z.string().trim().min(1, "Please add a subject").max(200),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(5000),
  /** Honeypot: real visitors never see or fill this field. */
  website: z.string().max(200),
  elapsedMs: z.number(),
});
export type ContactInput = z.infer<typeof contactSchema>;

export function isLikelySpam(input: Pick<ContactInput, "website" | "elapsedMs">): boolean {
  return input.website.trim() !== "" || input.elapsedMs < MIN_FORM_MS;
}

export type SiteSettings = {
  contact_email: string | null;
  github_url: string | null;
  resume: { file_name: string; updated_at: string | null } | null;
};

export const settingsInputSchema = z.object({
  contact_email: z.union([z.literal(""), z.email("Enter a valid email address").max(255)]),
  github_url: optionalLink,
});

export const RESUME_URL = "/api/public/resume";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_RESUME_BYTES = 10 * 1024 * 1024;
export const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
