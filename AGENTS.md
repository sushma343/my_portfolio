# Project rules

- Keep TanStack Start; do not migrate to Next.js. Why: existing working stack, SSR already covers SEO.
- Static personal content (name, about, skills, education, nav sections) lives only in `src/content/site.ts`. Why: content stays separate from components.
- Projects, resume file, contact email and GitHub link come from the database via server functions, never hard-coded in components. Why: editable from /admin.
- Shared types and zod schemas live in `src/lib/portfolio.ts`; client and server validate with the same schema. Why: one source of truth.
- Public reads use `publicClient()` (publishable key + RLS); admin server functions use `requireSupabaseAuth` and call `assertAdmin` first. Why: authorization is enforced server-side, not by the route guard.
- Storage buckets are private (workspace blocks public buckets); files are served through `src/routes/api/public/media.$.ts` and `resume.ts`. Why: same-origin URLs, downloads and PDF preview work.
- Admin routes that feed a form's initial state use `gcTime: 0` + `fetchQuery`. Why: a cached loader once let a stale form overwrite newer data.
- Project documentation is an ordered `sections` list; sections with empty bodies are hidden publicly (`visibleSections`). Why: never show filler or fabricated content.
- Colours and fonts are tokens in `src/styles.css` (`brand`, `surface`, `eyebrow`, `shell` utilities); no raw colour classes in components.
- In-page navigation uses `<Link to="/" hash=...>`; the Navbar handles hash scrolling and the active-section marker (`data-active`).

