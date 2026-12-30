import { describe, expect, it } from "vitest";
import { knowledgeBase } from "@/content/knowledge";
import { buildGroundedAnswer, retrieve, tokenize } from "@/lib/rag";

describe("portfolio assistant retrieval", () => {
  it("finds the right project for project questions", () => {
    const top = retrieve(knowledgeBase, "Explain the MamaMate project", 3)[0];
    expect(top?.chunk.source).toContain("MamaMate");
  });

  it("answers personal questions from the profile chunk", () => {
    const res = retrieve(knowledgeBase, "Who is Sushma Karki and where are her GitHub links?", 3);
    expect(
      res.some((r) => r.chunk.id === "person:profile" || r.chunk.id === "person:contact"),
    ).toBe(true);
  });

  it("says when nothing matches instead of inventing an answer", () => {
    const res = retrieve(knowledgeBase, "zzzz qqqq", 3);
    expect(res).toHaveLength(0);
    expect(buildGroundedAnswer(res)).toContain("could not find");
  });

  it("keeps every project in the knowledge base", () => {
    const ids = knowledgeBase.map((c) => c.id);
    for (const slug of [
      "mamamate-pregnancy-companion",
      "sentiment-analysis-rnn",
      "movie-recommendation-system",
    ]) {
      expect(ids).toContain(`project:${slug}`);
    }
  });

  it("includes synced GitHub facts for public repositories", () => {
    const repoChunks = knowledgeBase.filter((c) => c.id.endsWith(":repo"));
    expect(repoChunks.length).toBeGreaterThan(0);
    expect(repoChunks.some((c) => c.id === "project:mamamate-pregnancy-companion:repo")).toBe(true);
  });

  it("drops common stop words when tokenizing", () => {
    expect(tokenize("What is the RAG project?")).toEqual(["rag", "project"]);
  });
});
