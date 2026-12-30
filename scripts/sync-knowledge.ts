/**
 * Refreshes the chatbot's repository facts from GitHub.
 *
 * Reads every project in src/content/projects.ts, calls the GitHub REST API for its
 * repository (metadata + README), and writes src/content/synced-repos.ts.
 * Run: bun scripts/sync-knowledge.ts   (or `bun run sync:knowledge`)
 *
 * Optional env:
 *   GITHUB_TOKEN  - raises API rate limits and allows private repositories
 *   GITHUB_BRANCH - branch to read for repositories owned by WomenInAnimation2026 (default: sushma)
 */
import { existsSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { curatedProjects } from "../src/content/projects";

type RepoInfo = {
  slug: string;
  repo: string;
  description: string;
  language: string;
  stars: number;
  pushed_at: string;
  default_branch: string;
  readme_summary: string;
  readme_sha: string;
};

const token = process.env["GITHUB_TOKEN"]?.trim();
const branchForOrg = process.env["GITHUB_BRANCH"]?.trim() || "sushma";

function headers(accept = "application/vnd.github+json"): Record<string, string> {
  const h: Record<string, string> = {
    Accept: accept,
    "User-Agent": "sushma-portfolio-knowledge-sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

/** Parses https://github.com/owner/repo(/tree/branch/sub/path)? into owner, repo and branch. */
function parseRepoUrl(url: string): { owner: string; repo: string; branch: string | null } | null {
  let path: string;
  try {
    path = new URL(url.trim()).pathname;
  } catch {
    return null;
  }
  const parts = path
    .split("/")
    .filter(Boolean)
    .map((p) => decodeURIComponent(p));
  if (parts.length < 2) return null;
  const [owner, repo, kind, branch] = parts;
  if (!owner || !repo) return null;
  return {
    owner,
    repo: repo.replace(/\.git$/, ""),
    branch: kind === "tree" && branch ? branch : null,
  };
}

function cleanReadme(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^[#>*\-\s]+/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 700);
}

async function fetchJson(url: string, accept?: string) {
  const res = await fetch(url, { headers: headers(accept), signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res;
}

async function syncProject(url: string, slug: string, title: string): Promise<RepoInfo | null> {
  const parsed = parseRepoUrl(url);
  if (!parsed) {
    console.warn(`- skip ${title}: not a GitHub URL (${url})`);
    return null;
  }
  const { owner, repo } = parsed;
  const branch =
    parsed.branch ?? (owner.toLowerCase() === "womeninanimation2026" ? branchForOrg : null);
  const refQuery = branch ? `?ref=${encodeURIComponent(branch)}` : "";
  try {
    const metaRes = await fetchJson(`https://api.github.com/repos/${owner}/${repo}`);
    const meta = (await metaRes.json()) as {
      description: string | null;
      language: string | null;
      stargazers_count: number;
      pushed_at: string;
      default_branch: string;
    };
    let summary = "";
    let sha = "";
    try {
      const readmeRes = await fetchJson(
        `https://api.github.com/repos/${owner}/${repo}/readme${refQuery}`,
        "application/vnd.github.raw+json",
      );
      summary = cleanReadme(await readmeRes.text());
      sha = readmeRes.headers.get("etag") ?? "";
    } catch (e) {
      console.warn(
        `- ${owner}/${repo}: README not available (${e instanceof Error ? e.message : e})`,
      );
    }
    console.log(`- ok ${owner}/${repo}${branch ? ` @ ${branch}` : ""}`);
    return {
      slug,
      repo: `${owner}/${repo}`,
      description: meta.description ?? "",
      language: meta.language ?? "",
      stars: meta.stargazers_count ?? 0,
      pushed_at: meta.pushed_at ?? "",
      default_branch: meta.default_branch ?? "main",
      readme_summary: summary,
      readme_sha: sha.replace(/^W\//, ""),
    };
  } catch (e) {
    console.warn(
      `- skip ${owner}/${repo}: ${e instanceof Error ? e.message : e} (private or missing?)`,
    );
    return null;
  }
}

async function main() {
  console.log(`Syncing ${curatedProjects.length} projects from GitHub...`);
  const infos: RepoInfo[] = [];
  const seen = new Set<string>();
  for (const p of curatedProjects) {
    if (!p.github_url) continue;
    const parsed = parseRepoUrl(p.github_url);
    if (!parsed) {
      console.warn(`- skip ${p.title}: not a GitHub URL (${p.github_url})`);
      continue;
    }
    // Several projects can live in one branch (for example course repositories).
    const key = `${parsed.owner}/${parsed.repo}@${parsed.branch ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const info = await syncProject(p.github_url, p.slug, p.title);
    if (info) infos.push(info);
  }
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const out = join(root, "src", "content", "synced-repos.ts");
  const body = `// GENERATED by scripts/sync-knowledge.ts. Do not edit by hand.
// Run \`bun run sync:knowledge\` to refresh from GitHub.
export type SyncedRepo = {
  slug: string;
  repo: string;
  description: string;
  language: string;
  stars: number;
  pushed_at: string;
  default_branch: string;
  readme_summary: string;
  readme_sha: string;
};

export const syncedRepos: SyncedRepo[] = ${JSON.stringify(infos, null, 2)};
`;
  writeFileSync(out, body);
  // Keep the generated file in the project's Prettier format, so lint stays green.
  const prettier = join(root, "node_modules", ".bin", "prettier");
  if (existsSync(prettier)) execFileSync(prettier, ["--write", out], { stdio: "ignore" });
  console.log(`Wrote ${infos.length} repositories to src/content/synced-repos.ts`);
}

await main();
