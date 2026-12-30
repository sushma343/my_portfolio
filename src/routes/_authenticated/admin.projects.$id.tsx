import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { DeleteProjectButton } from "@/components/admin/DeleteProjectButton";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { adminProjectQuery, adminProjectsQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/projects/$id")({
  // No cached copy: the page waits for the latest saved data before showing the form.
  gcTime: 0,
  loader: async ({ context, params }) => {
    await Promise.all([
      // Always fetch the latest saved version so the form never starts from stale data.
      context.queryClient.fetchQuery(adminProjectQuery(params.id)),
      context.queryClient.ensureQueryData(adminProjectsQuery),
    ]);
  },
  component: EditProject,
});

function EditProject() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: project } = useSuspenseQuery(adminProjectQuery(id));
  const { data: projects } = useSuspenseQuery(adminProjectsQuery);
  if (!project) {
    return (
      <p className="text-sm text-muted-foreground">
        This project no longer exists.{" "}
        <Link to="/admin/projects" className="text-brand hover:underline">
          Back to projects
        </Link>
      </p>
    );
  }
  const { id: _id, created_at: _c, updated_at: _u, ...input } = project;
  return (
    <>
      <AdminHeader
        title="Edit Project"
        description={project.is_published ? "Published" : "Draft — not visible to visitors"}
        actions={
          <DeleteProjectButton
            id={project.id}
            title={project.title}
            onDeleted={() => void navigate({ to: "/admin/projects" })}
          />
        }
      />
      <ProjectForm
        key={`${project.id}-${project.updated_at}`}
        projectId={project.id}
        initial={input}
        categories={[...new Set(projects.map((p) => p.category).filter(Boolean))]}
      />
    </>
  );
}
