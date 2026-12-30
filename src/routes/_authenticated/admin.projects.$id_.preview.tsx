import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ProjectDetail } from "@/components/site/ProjectDetail";
import { adminProjectQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/projects/$id_/preview")({
  // No cached copy: the page waits for the latest saved data before showing the form.
  gcTime: 0,
  loader: ({ context, params }) => context.queryClient.fetchQuery(adminProjectQuery(params.id)),
  component: PreviewProject,
});

function PreviewProject() {
  const { id } = Route.useParams();
  const { data: project } = useSuspenseQuery(adminProjectQuery(id));
  if (!project)
    return <p className="text-sm text-muted-foreground">This project no longer exists.</p>;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-brand/40 bg-accent p-3 text-sm">
        <p>
          <strong>Preview.</strong>{" "}
          {project.is_published
            ? "This is how the published page looks."
            : "This draft is not visible to visitors."}
        </p>
        <Link
          to="/admin/projects/$id"
          params={{ id: project.id }}
          className="inline-flex items-center gap-2 font-medium text-brand hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back to editing
        </Link>
      </div>
      <div className="rounded-sm border border-border [&_.shell]:px-4 sm:[&_.shell]:px-6">
        <ProjectDetail project={project} prev={null} next={null} />
      </div>
    </>
  );
}
