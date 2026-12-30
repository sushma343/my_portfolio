import { queryOptions } from "@tanstack/react-query";
import {
  adminGetOverview,
  adminGetProject,
  adminGetSettings,
  adminListMessages,
  adminListProjects,
} from "./admin.functions";
import { getProjectBySlug, getPublishedProjects, getSiteSettings } from "./public.functions";

export const projectsQuery = queryOptions({
  queryKey: ["projects", "published"],
  queryFn: () => getPublishedProjects(),
  staleTime: 60_000,
});

export const projectQuery = (slug: string) =>
  queryOptions({
    queryKey: ["projects", "published", slug],
    queryFn: () => getProjectBySlug({ data: { slug } }),
    staleTime: 60_000,
  });

export const settingsQuery = queryOptions({
  queryKey: ["site-settings"],
  queryFn: () => getSiteSettings(),
  staleTime: 60_000,
});

export const adminProjectsQuery = queryOptions({
  queryKey: ["admin", "projects"],
  queryFn: () => adminListProjects(),
});
export const adminProjectQuery = (id: string) =>
  queryOptions({
    queryKey: ["admin", "projects", id],
    queryFn: () => adminGetProject({ data: { id } }),
  });
export const adminOverviewQuery = queryOptions({
  queryKey: ["admin", "overview"],
  queryFn: () => adminGetOverview(),
});
export const adminMessagesQuery = queryOptions({
  queryKey: ["admin", "messages"],
  queryFn: () => adminListMessages(),
});
export const adminSettingsQuery = queryOptions({
  queryKey: ["admin", "settings"],
  queryFn: () => adminGetSettings(),
});
