import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/lib/portfolio";
import { FeaturedProjectCard } from "./ProjectCard";
import { SectionHeading } from "./SectionHeading";

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const featured = projects.filter((p) => p.is_featured);
  const shown = featured.length > 0 ? featured : projects.slice(0, 2);
  return (
    <section id="projects" className="shell py-16 lg:py-24">
      <SectionHeading index="03" label="Projects" title="Selected projects">
        Practical work where I apply what I am learning in NLP, machine learning and generative AI.
      </SectionHeading>
      {shown.length === 0 ? (
        <p className="border-t border-border py-10 text-muted-foreground">
          Projects will appear here soon.
        </p>
      ) : (
        <div className="border-b border-border">
          {shown.map((p, i) => (
            <FeaturedProjectCard key={p.id} project={p} index={i} />
          ))}
        </div>
      )}
      <div className="mt-8">
        <Link
          to="/projects"
          className="inline-flex h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:text-brand hover:underline"
        >
          View all projects
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
