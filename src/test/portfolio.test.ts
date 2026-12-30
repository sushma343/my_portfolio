import { describe, expect, it } from "vitest";
import {
  contactSchema,
  emptyProject,
  isLikelySpam,
  projectInputSchema,
  slugify,
  visibleSections,
} from "@/lib/portfolio";

describe("project content rules", () => {
  it("hides sections that have no written content", () => {
    const shown = visibleSections([
      { title: "Methodology", body: "   \n " },
      { title: "Objective", body: "Identify sentiment in text." },
    ]);
    expect(shown.map((s) => s.title)).toEqual(["Objective"]);
  });

  it("builds meaningful URL slugs from titles", () => {
    expect(slugify("Sentiment Analysis Using NLP")).toBe("sentiment-analysis-using-nlp");
    expect(slugify("  RAG: Chatbot (v2)! ")).toBe("rag-chatbot-v2");
  });

  it("keeps development status and publication separate", () => {
    const draft = projectInputSchema.parse({
      ...emptyProject,
      title: "Done but private",
      slug: "done-but-private",
      project_status: "completed",
      is_published: false,
    });
    expect(draft.project_status).toBe("completed");
    expect(draft.is_published).toBe(false);
  });

  it("rejects unsafe links and foreign image addresses", () => {
    const base = { ...emptyProject, title: "X", slug: "x" };
    expect(
      projectInputSchema.safeParse({ ...base, github_url: "javascript:alert(1)" }).success,
    ).toBe(false);
    expect(
      projectInputSchema.safeParse({ ...base, thumbnail_url: "https://evil.example/a.png" })
        .success,
    ).toBe(false);
    expect(
      projectInputSchema.safeParse({ ...base, github_url: "https://github.com/sushma343" }).success,
    ).toBe(true);
  });
});

describe("contact form rules", () => {
  const valid = {
    name: "Asha",
    email: "asha@example.com",
    subject: "Hello",
    message: "I would like to talk about your projects.",
    website: "",
    elapsedMs: 8000,
  };

  it("accepts a complete message", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it("requires name, a valid email, subject and message", () => {
    expect(contactSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, subject: "" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "short" }).success).toBe(false);
  });

  it("treats a filled hidden field or an instant submission as spam", () => {
    expect(isLikelySpam({ website: "http://spam.example", elapsedMs: 8000 })).toBe(true);
    expect(isLikelySpam({ website: "", elapsedMs: 200 })).toBe(true);
    expect(isLikelySpam({ website: "", elapsedMs: 8000 })).toBe(false);
  });
});
