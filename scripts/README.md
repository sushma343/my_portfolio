# scripts

## sync-knowledge.ts

Refreshes `src/content/synced-repos.ts` from GitHub (repo description, language,
stars, last push date, README summary) for every project in
`src/content/projects.ts`. The chatbot reads this file through
`src/content/knowledge.ts`.

Run locally:

```bash
bun run sync:knowledge
# optional: GITHUB_TOKEN=... GITHUB_BRANCH=sushma bun run sync:knowledge
```

Runs automatically in `.github/workflows/sync-knowledge.yml` (weekly, on manual
run, and when `projects.ts` or the script changes). To include a private repo,
add a secret named `PRIVATE_REPO_TOKEN` with read access and pass it as
`GITHUB_TOKEN` in the workflow; without it, private repos are skipped safely.
