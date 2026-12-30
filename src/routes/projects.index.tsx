import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { ProjectCard } from "@/components/site/ProjectCard";
import { PublicLayout } from "@/components/site/PublicLayout";
import { RouteError } from "@/components/site/RouteStates";
import { projectsQuery, settingsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const SORTS = [
  { value: "featured", label: "Featured first" },
  { value: "newest", label: "Newest" },
  { value: "title", label: "Title A–Z" },
] as const;

const TITLE = "Projects — Sushma";
const DESCRIPTION =
  "Machine learning, NLP and generative AI projects by Sushma, including a RAG-based pregnancy information chatbot and sentiment analysis.";

export const Route = createFileRoute("/projects/")({
  validateSearch: (s: Record<string, unknown>): { category?: string; sort?: string } => {
    const category = s["category"];
    const sort = s["sort"];
    return {
      ...(typeof category === "string" && category ? { category } : {}),
      ...(typeof sort === "string" && sort ? { sort } : {}),
    };
  },
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(projectsQuery),
      context.queryClient.ensureQueryData(settingsQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectsPage,
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
});

function ProjectsPage() {
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const categories = [...new Set(projects.map((p) => p.category).filter(Boolean))].sort();
  const category = categories.includes(search.category ?? "") ? search.category : undefined;
  const sort = SORTS.find((s) => s.value === search.sort)?.value ?? "featured";

  const shown = projects
    .filter((p) => !category || p.category === category)
    .sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "newest") return b.created_at.localeCompare(a.created_at);
      return Number(b.is_featured) - Number(a.is_featured) || a.display_order - b.display_order;
    });

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-10 items-center rounded-sm border px-3 py-2 text-left font-mono text-xs",
      active
        ? "border-foreground bg-primary text-primary-foreground"
        : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
    );

  return (
    <PublicLayout>
      <div className="shell py-12 lg:py-20">
        <p className="eyebrow text-muted-foreground">
          <span className="text-brand">{String(projects.length).padStart(2, "0")}</span> / Projects
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Projects</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Practical work in machine learning, natural language processing and generative AI.
        </p>

        <div className="mt-10 flex flex-col gap-5 border-y border-border py-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
            <Link
              to="/projects"
              search={(prev) => ({ ...(prev.sort ? { sort: prev.sort } : {}) })}
              className={chip(!category)}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c}
                to="/projects"
                search={(prev) => ({ ...prev, category: c })}
                className={chip(category === c)}
              >
                {c}
              </Link>
            ))}
          </div>
          <label className="flex shrink-0 items-center gap-3 text-sm text-muted-foreground">
            Sort
            <select
              value={sort}
              onChange={(e) =>
                void navigate({ to: ".", search: (prev) => ({ ...prev, sort: e.target.value }) })
              }
              className="h-10 rounded-sm border border-input bg-background px-3 text-sm text-foreground"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {shown.length === 0 ? (
          <p className="py-16 text-muted-foreground">No projects to show yet.</p>
        ) : (
          <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">
            {shown.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
