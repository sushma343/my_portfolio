import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { About } from "@/components/site/About";
import { ContactSection } from "@/components/site/ContactSection";
import { Education } from "@/components/site/Education";
import { Hero } from "@/components/site/Hero";
import { Interests } from "@/components/site/Interests";
import { Learning } from "@/components/site/Learning";
import { ProjectsSection } from "@/components/site/ProjectsSection";
import { PublicLayout } from "@/components/site/PublicLayout";
import { ResumeSection } from "@/components/site/ResumeSection";
import { Skills } from "@/components/site/Skills";
import { RouteError } from "@/components/site/RouteStates";
import { person } from "@/content/site";
import { projectsQuery, settingsQuery } from "@/lib/queries";

const TITLE = "Sushma — Aspiring AI/ML Engineer | Portfolio";
const DESCRIPTION =
  "Computer Engineering graduate from Kathmandu, Nepal, building projects in machine learning, NLP and Retrieval-Augmented Generation.";

// The home route ships no og:image, so hosting can supply the project's social preview.
export const Route = createFileRoute("/")({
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
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: person.name,
          jobTitle: "Computer Engineering Graduate",
          address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
          alumniOf: { "@type": "CollegeOrUniversity", name: "Kantipur City College" },
          sameAs: [person.linkedin],
        }),
      },
    ],
  }),
  component: Index,
  errorComponent: (props: ErrorComponentProps) => <RouteError {...props} />,
});

/** Home page: add future sections (e.g. Research & Learning) to this list and to navSections. */
function Index() {
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const { data: settings } = useSuspenseQuery(settingsQuery);
  return (
    <PublicLayout>
      <Hero settings={settings} />
      <About />
      <Skills />
      <ProjectsSection projects={projects} />
      <Learning />
      <Education />
      <ResumeSection settings={settings} />
      <Interests />
      <ContactSection settings={settings} />
    </PublicLayout>
  );
}
