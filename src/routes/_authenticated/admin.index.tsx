import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { STATUS_LABELS } from "@/lib/portfolio";
import { adminOverviewQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOverviewQuery),
  component: Overview,
});

function Overview() {
  const { data } = useSuspenseQuery(adminOverviewQuery);
  const published = data.projects.filter((p) => p.is_published).length;
  const stats = [
    { label: "Projects", value: data.projects.length },
    { label: "Published", value: published },
    { label: "Drafts", value: data.projects.length - published },
    { label: "Featured", value: data.projects.filter((p) => p.is_featured).length },
    { label: "Messages", value: data.messageCount },
  ];
  return (
    <>
      <AdminHeader title="Overview" description="A summary of what is on your portfolio." />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="bg-card p-4">
            <dt className="eyebrow text-muted-foreground">{s.label}</dt>
            <dd className="mt-2 text-3xl font-semibold tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-sm border border-border bg-card p-5">
          <h2 className="font-medium">Resume</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.settings.resume
              ? `Current file: ${data.settings.resume.file_name}`
              : "No resume uploaded yet. Visitors see a “coming soon” note."}
          </p>
          <Link
            to="/admin/resume"
            className="mt-3 inline-block text-sm font-medium text-brand hover:underline"
          >
            Manage resume
          </Link>
        </div>
        <div className="rounded-sm border border-border bg-card p-5">
          <h2 className="font-medium">Quick actions</h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link to="/admin/projects/new" className="font-medium text-brand hover:underline">
                Add a project
              </Link>
            </li>
            <li>
              <Link to="/admin/messages" className="font-medium text-brand hover:underline">
                Read messages
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold tracking-tight">Recently updated</h2>
      <ul className="mt-3 divide-y divide-border rounded-sm border border-border bg-card">
        {data.projects.slice(0, 5).map((p) => (
          <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
            <Link
              to="/admin/projects/$id"
              params={{ id: p.id }}
              className="truncate font-medium hover:text-brand"
            >
              {p.title}
            </Link>
            <span className="eyebrow shrink-0 text-muted-foreground">
              {STATUS_LABELS[p.project_status]} · {p.is_published ? "Published" : "Draft"}
            </span>
          </li>
        ))}
        {data.projects.length === 0 ? (
          <li className="p-4 text-sm text-muted-foreground">No projects yet.</li>
        ) : null}
      </ul>
    </>
  );
}
