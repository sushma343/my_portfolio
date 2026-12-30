import type { KnowledgeChunk } from "@/content/knowledge";

/**
 * Small lexical retriever for the portfolio assistant.
 * Tokens are lower-cased words; each chunk is scored by term overlap weighted
 * with IDF so rare words (project names, "RAG", "Nepali") matter more.
 */

const STOP = new Set(
  "a an the and or of to in on for with is are was were be been am do does did what which who whom how when where why tell me about you your yours yourself herself himself themselves i my can could would should please give show explain describe list does did it its this that these those from as at by has have had not no yes there their them they he she his her".split(
    " ",
  ),
);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t));
}

type Index = {
  chunks: (KnowledgeChunk & { tokens: string[] })[];
  idf: Map<string, number>;
};

let cached: { chunks: KnowledgeChunk[]; index: Index } | null = null;

function buildIndex(chunks: KnowledgeChunk[]): Index {
  const docs = chunks.map((c) => ({ ...c, tokens: tokenize(`${c.title} ${c.text}`) }));
  const df = new Map<string, number>();
  for (const d of docs) {
    for (const t of new Set(d.tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const idf = new Map<string, number>();
  for (const [t, n] of df) idf.set(t, Math.log(1 + docs.length / (1 + n)));
  return { chunks: docs, idf };
}

export function retrieve(chunks: KnowledgeChunk[], query: string, k = 4) {
  if (!cached || cached.chunks !== chunks) cached = { chunks, index: buildIndex(chunks) };
  const index = cached.index;
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];
  const unique = [...new Set(qTokens)];
  const scored = index.chunks.map((c) => {
    const counts = new Map<string, number>();
    for (const t of c.tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
    let score = 0;
    for (const t of unique) {
      const n = counts.get(t);
      if (!n) continue;
      score += (index.idf.get(t) ?? 1) * (1 + Math.min(n, 3) * 0.2);
      if (c.title.toLowerCase().includes(t)) score += 2;
    }
    return { chunk: c, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((s) => ({
      chunk: { id: s.chunk.id, title: s.chunk.title, text: s.chunk.text, source: s.chunk.source },
      score: s.score,
    }));
}

/** Fallback answer when no LLM key is configured: returns retrieved content, labelled. */
export function buildGroundedAnswer(results: ReturnType<typeof retrieve>): string {
  if (results.length === 0) {
    return "I could not find this in Sushma's portfolio knowledge base yet. Try asking about her background, skills, interests (tea, coffee, books, movies, music, hiking), projects (MamaMate, Nepali sentiment analysis, ASL classification, movie recommendations, the Transformer translation model, library management system, weather dashboard) or contact details.";
  }
  const lines = results.slice(0, 3).map((r) => `- ${r.chunk.text.trim().slice(0, 600)}`);
  return `Here is what I found in Sushma's portfolio knowledge base:\n\n${lines.join("\n\n")}\n\n(Answered from saved portfolio content. Connect an LLM API key to get a more natural reply.)`;
}
