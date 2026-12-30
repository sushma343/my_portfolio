import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { emptyProject } from "@/lib/portfolio";
import { adminProjectsQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/projects/new")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminProjectsQuery),
  component: NewProject,
});

function NewProject() {
  const { data: projects } = useSuspenseQuery(adminProjectsQuery);
  const categories = [...new Set(projects.map((p) => p.category).filter(Boolean))];
  const nextOrder = projects.reduce((m, p) => Math.max(m, p.display_order), 0) + 1;
  return (
    <>
      <AdminHeader
        title="Add Project"
        description="New projects start as drafts until you publish them."
      />
      <ProjectForm
        projectId={null}
        initial={{ ...emptyProject, display_order: nextOrder }}
        categories={categories}
      />
    </>
  );
}
