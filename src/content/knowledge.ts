import {
  about,
  education,
  learning,
  learningNow,
  person,
  personalInterests,
  skillGroups,
} from "./site";
import { curatedProjects } from "./projects";
import { syncedRepos } from "./synced-repos";
import personalKnowledge from "../../rag/personal-knowledge.json";

/**
 * Central knowledge base for the portfolio assistant.
 * Built from the same content files as the website, so the chatbot and the
 * pages never disagree. Each chunk keeps a title and source label for citations.
 */
export type KnowledgeChunk = {
  id: string;
  title: string;
  text: string;
  source: string;
};

function personalChunks(): KnowledgeChunk[] {
  const edu = education
    .map(
      (e) =>
        `${e.degree} at ${e.institution}, ${e.location} (${e.period}), status: ${e.status}. ${e.summary}`,
    )
    .join(" ");
  return [
    {
      id: "person:profile",
      title: "Who is Sushma Karki?",
      source: "About Sushma",
      text: `${person.name} is a ${person.identity} based in ${person.location}. ${person.intro} ${person.educationLine}.`,
    },
    {
      id: "person:education",
      title: "Education",
      source: "Education",
      text: edu,
    },
    {
      id: "person:about",
      title: "About and learning approach",
      source: "About",
      text: about.paragraphs.join(" "),
    },
    {
      id: "person:interests",
      title: "Technical interests",
      source: "About",
      text: `Technical interests: ${about.interests.join(", ")}.`,
    },
    {
      id: "person:personal",
      title: "Personal interests",
      source: "Interests",
      text: personalInterests.map((i) => `${i.title}: ${i.body}`).join(" "),
    },
    {
      id: "person:skills",
      title: "Technical skills",
      source: "Skills",
      text:
        skillGroups.map((g) => `${g.title}: ${g.items.join(", ")}.`).join(" ") +
        ` Currently exploring: ${learningNow.items.join(", ")}.`,
    },
    {
      id: "person:learning",
      title: "Learning and exploration",
      source: "Learning",
      text: `${learning.intro} ${learning.items.map((i) => `${i.title}: ${i.body}`).join(" ")}`,
    },
    {
      id: "person:contact",
      title: "Contact and links",
      source: "Contact",
      text: `GitHub: ${person.github}. LinkedIn: ${person.linkedin}. Email: ${person.email}. Location: ${person.location}. Open to conversations about AI and machine learning, opportunities and collaboration.`,
    },
  ];
}

function personalKnowledgeChunks(): KnowledgeChunk[] {
  return personalKnowledge.map((c) => ({
    id: c.id,
    title: c.title,
    source: c.source,
    text: c.text,
  }));
}

function projectOverviewChunk(): KnowledgeChunk {
  return {
    id: "projects:overview",
    title: "Projects overview",
    source: "Projects",
    text: `Sushma's portfolio projects: ${curatedProjects
      .map((p) => `${p.title} (${p.category}) — ${p.short_description}`)
      .join(" ")}`,
  };
}

function projectChunks(): KnowledgeChunk[] {
  return curatedProjects.flatMap((p) => {
    const base: KnowledgeChunk = {
      id: `project:${p.slug}`,
      title: `Project: ${p.title}`,
      source: p.title,
      text: [
        `${p.title} (${p.category}). Status: ${p.project_status}.`,
        p.short_description,
        p.full_description,
        `Technologies: ${p.technologies.join(", ")}.`,
        p.github_url ? `GitHub: ${p.github_url}` : "",
        p.notice ? `Notice: ${p.notice}` : "",
        p.metrics.length
          ? `Key numbers: ${p.metrics.map((m) => `${m.label} ${m.value}`).join("; ")}.`
          : "",
      ]
        .filter(Boolean)
        .join(" "),
    };
    const sectionChunks = p.sections
      .filter((s) => s.body.trim())
      .map((s) => ({
        id: `project:${p.slug}:${s.title.toLowerCase().replace(/\s+/g, "-")}`,
        title: `${p.title} — ${s.title}`,
        source: p.title,
        text: `${p.title} — ${s.title}: ${s.body}`,
      }));
    const workflowChunk: KnowledgeChunk[] = p.workflow_steps.length
      ? [
          {
            id: `project:${p.slug}:workflow`,
            title: `${p.title} — Workflow`,
            source: p.title,
            text: `${p.title} workflow: ${p.workflow_steps.join(" → ")}.`,
          },
        ]
      : [];
    return [base, workflowChunk[0], ...sectionChunks].filter(Boolean) as KnowledgeChunk[];
  });
}

/**
 * Live repository facts from src/content/synced-repos.ts, refreshed by
 * `bun run sync:knowledge` (also runs in the "Sync knowledge" GitHub Action).
 */
function repoChunks(): KnowledgeChunk[] {
  return syncedRepos.flatMap((r) => {
    const p = curatedProjects.find((x) => x.slug === r.slug);
    if (!p) return [];
    const title = p.title;
    const text = [
      `GitHub repository for ${title}: ${r.repo}.`,
      r.description ? `Repository description: ${r.description}.` : "",
      r.language ? `Main language: ${r.language}.` : "",
      r.pushed_at ? `Last push to GitHub: ${r.pushed_at.slice(0, 10)}.` : "",
      r.stars > 0 ? `Stars: ${r.stars}.` : "",
      r.readme_summary ? `From the repository README: ${r.readme_summary}` : "",
    ]
      .filter(Boolean)
      .join(" ");
    return [
      {
        id: `project:${r.slug}:repo`,
        title: `${title} — GitHub repository status`,
        source: `${title} (GitHub)`,
        text,
      },
    ];
  });
}

export const knowledgeBase: KnowledgeChunk[] = [
  ...personalChunks(),
  ...personalKnowledgeChunks(),
  projectOverviewChunk(),
  ...projectChunks(),
  ...repoChunks(),
];
