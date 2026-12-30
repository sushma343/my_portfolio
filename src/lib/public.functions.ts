import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { contactSchema, isLikelySpam, type ProjectLink } from "./portfolio";
import {
  fetchPublishedProjects,
  fetchSiteSettings,
  isBackendConfigured,
  publicClient,
} from "./portfolio.server";

export const getPublishedProjects = createServerFn({ method: "GET" }).handler(async () =>
  fetchPublishedProjects(),
);

export const getProjectBySlug = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => {
    const all = await fetchPublishedProjects();
    const index = all.findIndex((p) => p.slug === data.slug);
    const project = all[index];
    if (!project) return null;
    const link = (i: number): ProjectLink | null => {
      const p = all[i];
      return p ? { slug: p.slug, title: p.title } : null;
    };
    return { project, prev: link(index - 1), next: link(index + 1) };
  });

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () =>
  fetchSiteSettings(),
);

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    // Bots get a normal-looking answer, but nothing is stored.
    if (isLikelySpam(data)) return { ok: true as const };
    if (!isBackendConfigured()) {
      return { ok: false as const, error: "Contact delivery is temporarily unavailable." };
    }
    const { error } = await publicClient().from("contact_messages").insert({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    });
    if (error) {
      console.error("[contact] insert failed", error.message);
      return { ok: false as const, error: "Your message could not be sent. Please try again." };
    }
    return { ok: true as const };
  });
