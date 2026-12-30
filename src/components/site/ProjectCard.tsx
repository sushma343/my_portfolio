import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ExternalLink, Github, Play } from "lucide-react";
import { hasDemo } from "@/content/demo-slugs";
import type { Project } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { ProjectCover } from "./ProjectCover";
import { StatusBadge, Tag } from "./Tag";

function CardLinks({ project }: { project: Project }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        className="inline-flex h-11 items-center gap-2 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        View Details
        <ArrowUpRight className="size-4" aria-hidden />
      </Link>
      {hasDemo(project.slug) ? (
        <Link
          to="/projects/$slug"
          params={{ slug: project.slug }}
          hash="demo"
          className="inline-flex h-11 items-center gap-2 rounded-sm border border-foreground/25 px-4 text-sm font-medium hover:border-foreground"
        >
          <Play className="size-4" aria-hidden />
          Try Demo
        </Link>
      ) : null}
      {project.github_url ? (
        <a
          href={project.github_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center gap-2 text-sm font-medium hover:text-brand"
        >
          <Github className="size-4" aria-hidden />
          GitHub
        </a>
      ) : null}
      {project.demo_url ? (
        <a
          href={project.demo_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center gap-2 text-sm font-medium hover:text-brand"
        >
          <ExternalLink className="size-4" aria-hidden />
          Live Demo
        </a>
      ) : null}
    </div>
  );
}

function CardText({ project, large }: { project: Project; large: boolean }) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {project.category ? <p className="eyebrow text-brand">{project.category}</p> : <span />}
        <StatusBadge status={project.project_status} />
      </div>
      <h3
        className={cn(
          "mt-3 font-semibold tracking-tight text-balance",
          large ? "text-2xl sm:text-3xl" : "text-xl",
        )}
      >
        <Link to="/projects/$slug" params={{ slug: project.slug }} className="hover:text-brand">
          {project.title}
        </Link>
      </h3>
      {project.short_description ? (
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {project.short_description}
        </p>
      ) : null}
      {project.technologies.length > 0 ? (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {project.technologies.map((t) => (
            <li key={t}>
              <Tag>{t}</Tag>
            </li>
          ))}
        </ul>
      ) : null}
      <CardLinks project={project} />
    </div>
  );
}

/** Wide, alternating layout used for featured projects on the home page. */
export function FeaturedProjectCard({
  project,
  index,
  eager = false,
}: {
  project: Project;
  index: number;
  eager?: boolean;
}) {
  const flip = index % 2 === 1;
  return (
    <article className="grid items-center gap-8 border-t border-border py-10 lg:grid-cols-12 lg:gap-12 lg:py-14">
      <div className={cn("lg:col-span-7", flip && "lg:order-2")}>
        <Link to="/projects/$slug" params={{ slug: project.slug }} aria-hidden="true" tabIndex={-1}>
          <ProjectCover
            title={project.title}
            thumbnailUrl={project.thumbnail_url}
            style={project.cover_style}
            eager={eager}
          />
        </Link>
      </div>
      <div className={cn("lg:col-span-5", flip && "lg:order-1")}>
        <p className="eyebrow mb-4 text-muted-foreground">
          Featured · {String(index + 1).padStart(2, "0")}
        </p>
        <CardText project={project} large />
      </div>
    </article>
  );
}

/** Compact card used in the project gallery grid. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex flex-col">
      <Link to="/projects/$slug" params={{ slug: project.slug }} aria-hidden="true" tabIndex={-1}>
        <ProjectCover
          title={project.title}
          thumbnailUrl={project.thumbnail_url}
          style={project.cover_style}
        />
      </Link>
      <div className="mt-5">
        <CardText project={project} large={false} />
      </div>
    </article>
  );
}
