import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ProjectDetail } from "@/components/site/ProjectDetail";
import { PublicLayout } from "@/components/site/PublicLayout";
import { ProjectNotFound, RouteError } from "@/components/site/RouteStates";
import { projectQuery, settingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ context, params }) => {
    const [result] = await Promise.all([
      context.queryClient.ensureQueryData(projectQuery(params.slug)),
      context.queryClient.ensureQueryData(settingsQuery),
    ]);
    if (!result) throw notFound();
    return { title: result.project.title, description: result.project.short_description };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Project — Sushma" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} — Sushma`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.description },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectPage,
  notFoundComponent: () => (
    <PublicLayout>
      <ProjectNotFound />
    </PublicLayout>
  ),
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
});

function ProjectPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(projectQuery(slug));
  if (!data) return <ProjectNotFound />;
  return (
    <PublicLayout>
      <ProjectDetail project={data.project} prev={data.prev} next={data.next} />
    </PublicLayout>
  );
}
