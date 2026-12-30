import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Eye, Pencil, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { DeleteProjectButton } from "@/components/admin/DeleteProjectButton";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { adminPatchProject } from "@/lib/admin.functions";
import { PROJECT_STATUSES, STATUS_LABELS } from "@/lib/portfolio";
import { adminProjectsQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/projects/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminProjectsQuery),
  component: ProjectsAdmin,
});

function ProjectsAdmin() {
  const { data: projects } = useSuspenseQuery(adminProjectsQuery);
  const queryClient = useQueryClient();
  const patch = useServerFn(adminPatchProject);
  const mutation = useMutation({
    mutationFn: patch,
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Updated");
    },
    onError: () => toast.error("The change could not be saved"),
  });

  return (
    <>
      <AdminHeader
        title="Projects"
        description="Published projects are visible to everyone; drafts are only visible here."
        actions={
          <Button asChild>
            <Link to="/admin/projects/new">
              <Plus /> Add Project
            </Link>
          </Button>
        }
      />
      {projects.length === 0 ? (
        <p className="rounded-sm border border-dashed border-input p-8 text-center text-sm text-muted-foreground">
          No projects yet. Add your first one.
        </p>
      ) : (
        <ul className="space-y-4">
          {projects.map((p) => (
            <li key={p.id} className="rounded-sm border border-border bg-card p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="eyebrow text-muted-foreground">
                    {p.category || "No category"} · order {p.display_order}
                  </p>
                  <h2 className="mt-1 font-semibold tracking-tight">{p.title}</h2>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">/projects/{p.slug}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/admin/projects/$id" params={{ id: p.id }}>
                      <Pencil /> Edit
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/admin/projects/$id/preview" params={{ id: p.id }}>
                      <Eye /> Preview
                    </Link>
                  </Button>
                  <DeleteProjectButton id={p.id} title={p.title} />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-4 text-sm">
                <label className="flex items-center gap-2">
                  <Switch
                    checked={p.is_published}
                    disabled={mutation.isPending}
                    aria-label={`Published: ${p.title}`}
                    onCheckedChange={(v) =>
                      mutation.mutate({ data: { id: p.id, is_published: v } })
                    }
                  />
                  {p.is_published ? "Published" : "Draft"}
                </label>
                <label className="flex items-center gap-2">
                  <Switch
                    checked={p.is_featured}
                    disabled={mutation.isPending}
                    aria-label={`Featured: ${p.title}`}
                    onCheckedChange={(v) => mutation.mutate({ data: { id: p.id, is_featured: v } })}
                  />
                  <Star className="size-3.5" aria-hidden /> Featured
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-muted-foreground">Status</span>
                  <select
                    value={p.project_status}
                    disabled={mutation.isPending}
                    aria-label={`Development status: ${p.title}`}
                    onChange={(e) => {
                      const v = PROJECT_STATUSES.find((s) => s === e.target.value);
                      if (v) mutation.mutate({ data: { id: p.id, project_status: v } });
                    }}
                    className="h-9 rounded-sm border border-input bg-background px-2 text-sm"
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
