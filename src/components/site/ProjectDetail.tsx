import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ExternalLink, Github, Info } from "lucide-react";
import type { ReactNode } from "react";
import { hasDemo } from "@/content/demo-slugs";
import { slugify, visibleSections, type Project, type ProjectLink } from "@/lib/portfolio";
import { ProjectDemo } from "./demos/ProjectDemo";
import { ImageGallery } from "./ImageGallery";
import { ProjectCover } from "./ProjectCover";
import { RichText } from "./RichText";
import { StatusBadge, Tag } from "./Tag";
import { WorkflowDiagram } from "./WorkflowDiagram";

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-border py-10">
      <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/**
 * Full project documentation page. Shared by the public page and the admin
 * preview. Sections without content are left out entirely.
 */
export function ProjectDetail({
  project,
  prev,
  next,
}: {
  project: Project;
  prev: ProjectLink | null;
  next: ProjectLink | null;
}) {
  const sections = visibleSections(project.sections);
  const showDemo = hasDemo(project.slug);
  const toc = [
    ...(showDemo ? [{ id: "demo", title: "Try it" }] : []),
    ...(project.full_description.trim() ? [{ id: "overview", title: "Project Overview" }] : []),
    ...(project.workflow_steps.length > 0 ? [{ id: "workflow", title: "Workflow" }] : []),
    ...sections.map((s) => ({ id: `s-${slugify(s.title)}`, title: s.title })),
    ...(project.metrics.length > 0 ? [{ id: "evaluation", title: "Evaluation Results" }] : []),
    ...(project.screenshots.length > 0 ? [{ id: "screenshots", title: "Screenshots" }] : []),
  ];

  return (
    <article className="shell py-10 lg:py-16">
      <Link
        to="/projects"
        className="inline-flex h-10 items-center gap-2 text-sm text-muted-foreground hover:text-brand"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to Projects
      </Link>

      <header className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {project.category ? <p className="eyebrow text-brand">{project.category}</p> : null}
            <StatusBadge status={project.project_status} />
          </div>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
            {project.title}
          </h1>
          {project.short_description ? (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {project.short_description}
            </p>
          ) : null}
          {project.github_url || project.demo_url ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.github_url ? (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <Github className="size-4" aria-hidden />
                  GitHub Repository
                </a>
              ) : null}
              {project.demo_url ? (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-sm border border-foreground/25 px-5 text-sm font-medium hover:border-foreground"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Live Demonstration
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
        {project.technologies.length > 0 ? (
          <div className="lg:col-span-4 lg:border-l lg:border-border lg:pl-8">
            <h2 className="eyebrow text-muted-foreground">Technical stack</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.technologies.map((t) => (
                <li key={t}>
                  <Tag>{t}</Tag>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      <ProjectCover
        title={project.title}
        thumbnailUrl={project.thumbnail_url}
        style={project.cover_style}
        eager
        className="mt-10 aspect-[16/9] sm:aspect-[21/9]"
      />

      {project.notice.trim() ? (
        <aside
          role="note"
          aria-label="Important notice"
          className="mt-8 grid grid-cols-[1.25rem_minmax(0,1fr)] gap-4 rounded-sm border border-brand/40 bg-accent p-5"
        >
          <Info className="mt-0.5 size-5 text-brand" aria-hidden />
          <div>
            <p className="eyebrow text-brand">Important notice</p>
            <p className="mt-2 text-sm leading-relaxed">{project.notice}</p>
          </div>
        </aside>
      ) : null}

      {showDemo ? <ProjectDemo slug={project.slug} /> : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {toc.length > 1 ? (
          <nav aria-label="On this page" className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24">
              <p className="eyebrow text-muted-foreground">On this page</p>
              <ol className="mt-3 space-y-2 border-l border-border text-sm">
                {toc.map((t) => (
                  <li key={t.id}>
                    <a
                      href={`#${t.id}`}
                      className="-ml-px block border-l border-transparent pl-4 text-muted-foreground hover:border-brand hover:text-foreground"
                    >
                      {t.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        ) : null}

        <div className={toc.length > 1 ? "lg:col-span-9" : "lg:col-span-9 lg:col-start-1"}>
          {project.full_description.trim() ? (
            <Block id="overview" title="Project Overview">
              <RichText text={project.full_description} />
            </Block>
          ) : null}

          {project.workflow_steps.length > 0 ? (
            <Block id="workflow" title="Workflow">
              <div className="rounded-sm border border-border bg-surface p-5 sm:p-8">
                <WorkflowDiagram steps={project.workflow_steps} />
              </div>
            </Block>
          ) : null}

          {sections.map((s) => (
            <Block key={s.title} id={`s-${slugify(s.title)}`} title={s.title}>
              <RichText text={s.body} />
            </Block>
          ))}

          {project.metrics.length > 0 ? (
            <Block id="evaluation" title="Evaluation Results">
              <div className="overflow-x-auto rounded-sm border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface">
                    <tr>
                      <th
                        scope="col"
                        className="eyebrow px-4 py-3 font-normal text-muted-foreground"
                      >
                        Metric
                      </th>
                      <th
                        scope="col"
                        className="eyebrow px-4 py-3 font-normal text-muted-foreground"
                      >
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {project.metrics.map((m, i) => (
                      <tr key={`${i}-${m.label}`} className="border-t border-border">
                        <th scope="row" className="px-4 py-3 font-medium">
                          {m.label}
                        </th>
                        <td className="px-4 py-3 font-mono">{m.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Block>
          ) : null}

          {project.screenshots.length > 0 ? (
            <Block id="screenshots" title="Screenshots">
              <ImageGallery images={project.screenshots} title={project.title} />
            </Block>
          ) : null}

          {sections.length === 0 && !project.full_description.trim() ? (
            <p className="border-t border-border py-10 text-muted-foreground">
              Detailed documentation for this project is being written.
            </p>
          ) : sections.length < project.sections.length ? (
            <p className="border-t border-border py-8 text-sm text-muted-foreground">
              More documentation for this project is being written and will be added here.
            </p>
          ) : null}
        </div>
      </div>

      {prev || next ? (
        <nav
          aria-label="More projects"
          className="mt-6 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2"
        >
          {prev ? (
            <Link
              to="/projects/$slug"
              params={{ slug: prev.slug }}
              className="group bg-background p-5 hover:bg-surface"
            >
              <span className="eyebrow inline-flex items-center gap-2 text-muted-foreground">
                <ArrowLeft className="size-3.5" aria-hidden />
                Previous project
              </span>
              <span className="mt-2 block font-medium group-hover:text-brand">{prev.title}</span>
            </Link>
          ) : (
            <span className="hidden bg-background sm:block" />
          )}
          {next ? (
            <Link
              to="/projects/$slug"
              params={{ slug: next.slug }}
              className="group bg-background p-5 hover:bg-surface sm:text-right"
            >
              <span className="eyebrow inline-flex items-center gap-2 text-muted-foreground">
                Next project
                <ArrowRight className="size-3.5" aria-hidden />
              </span>
              <span className="mt-2 block font-medium group-hover:text-brand">{next.title}</span>
            </Link>
          ) : (
            <span className="hidden bg-background sm:block" />
          )}
        </nav>
      ) : null}
    </article>
  );
}
