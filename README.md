# Sushma — AI/ML Engineer Portfolio

Personal portfolio with a public site and a private admin dashboard for managing
projects, the resume PDF and contact messages.

## Stack and technical decisions

| Area      | Choice                                                                          | Why                                                                                                         |
| --------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Framework | TanStack Start (React 19, TypeScript, Vite, server-side rendering)              | The project started on this stack; kept instead of migrating to Next.js. Pages are server-rendered for SEO. |
| Styling   | Tailwind CSS v4 with design tokens in `src/styles.css`, shadcn/ui, Lucide icons | One place for colours, fonts and dark mode.                                                                 |
| Data      | Supabase (PostgreSQL, authentication, file storage)                             | Persistent storage with row-level security.                                                                 |
| Hosting   | TanStack Start / Nitro (portable server runtime)                                | Build output can be deployed to a supported host.                                                           |

## Structure

```
src/content/site.ts          Name, about text, skills, education, nav sections (edit here)
src/lib/portfolio.ts         Shared types + validation schemas (browser-safe)
src/lib/portfolio.server.ts  Server-only data helpers
src/lib/public.functions.ts  Public server functions (published projects, settings, contact)
src/lib/admin.functions.ts   Admin server functions (each re-checks the admin role)
src/lib/auth.functions.ts    One-time administrator setup
src/components/site/         Public components (Navbar, Hero, ProjectCard, ProjectDetail, ...)
src/components/admin/        Admin components (ProjectForm, ...)
src/routes/                  Pages: /, /projects, /projects/$slug, /auth, /admin/*
src/routes/api/public/       Resume and project-image delivery
drizzle/migrations/          Database schema history (manage through the existing database workflow)
```

Adding a future section (Research & Learning, Experience, Publications): create a
component in `src/components/site/`, add it to `src/routes/index.tsx` and to
`navSections` in `src/content/site.ts`. Database-backed sections follow the
`projects` pattern (table + row-level security + server functions).

## Data model

- `projects` — title, slug, short/full description, category, technologies, thumbnail,
  links, `project_status` (planning / in_progress / completed), `is_published`,
  `is_featured`, `display_order`, plus documentation: `sections`, `workflow_steps`,
  `metrics`, `screenshots`, `notice`.
- `site_settings` — contact email, GitHub link, current resume file.
- `contact_messages` — contact form submissions.
- `user_roles` — who is an administrator.

## Security

- Visitors can read only published projects (row-level security). Drafts are never sent to the public site.
- Only the administrator can create, edit or delete projects, upload files, read messages or change settings.
  This is enforced in the database and re-checked in every admin server function.
- Public sign-up is disabled. The administrator account is created once at `/auth`
  (first-time setup); after that the setup form is refused.
- Uploads are limited by type and size (images ≤ 5 MB; resume PDF ≤ 10 MB) in private storage.
- The contact form validates input on the server and uses a hidden-field + minimum-time spam check.
- No secret keys are in the source. `.env` holds only public values.

## Portfolio assistant (RAG)

- Knowledge base: `src/content/knowledge.ts`. It is built from `src/content/site.ts` and
  `src/content/projects.ts`, so the chatbot and the pages always use the same facts.
- Retrieval: `src/lib/rag.ts` (token overlap with IDF weights, top chunks).
- API: `POST /api/chat` in `src/routes/api/chat.ts`. It sends the top chunks and the question
  to an OpenAI-compatible LLM. Set ONE provider key on the server: `GROQ_API_KEY`,
  `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `XAI_API_KEY` or `LLM_API_KEY` (+ `LLM_BASE_URL`,
  `LLM_MODEL`). Without a key it still answers from retrieved content.
- UI: `src/components/site/ChatWidget.tsx`, shown on every public page.
- The assistant is part of the portfolio, not a project card.
- Automatic sync: `bun run sync:knowledge` reads every project repository from GitHub
  (description, language, stars, last push date, README summary) and writes
  `src/content/synced-repos.ts`, which the knowledge base uses. The workflow
  `.github/workflows/sync-knowledge.yml` runs it every Monday, when `projects.ts` or the
  script changes, and on manual run. To include a private repository, add a secret token
  with read access and set it as `GITHUB_TOKEN` in that workflow. See `scripts/README.md`.

## Local development

```bash
bun install
bun run dev          # http://localhost:8080
bun run test         # unit tests
bun run lint
bun run build        # production build
```

Copy `.env.example` to `.env` for local development.

## Deployment (Vercel)

1. Import `sushma343/my_portfolio` in Vercel. The build command is `bun run build`; Nitro
   detects Vercel and writes `.vercel/output`.
2. Add the env vars you need from `.env.example` in Project Settings (at minimum an LLM key
   for the assistant; Supabase vars are optional and only needed for `/admin`).
3. Deploy. No env vars are required for the public pages: they fall back to
   `src/content/projects.ts` and the links in `src/content/site.ts`.

Configure the Supabase variables in `.env.example` on the deployment host if you want the admin dashboard.
The private resume/image delivery routes require `SUPABASE_SERVICE_ROLE_KEY`;
keep it server-only and never expose it through a `VITE_*` variable.

## Known limitations

- New contact messages are stored and shown in `/admin/messages`; email notifications
  need a verified email domain.
- `robots.txt` has no `Sitemap:` line until the final domain is known (`/sitemap.xml` exists).
