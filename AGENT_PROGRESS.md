# AGENT_PROGRESS.md

Last updated: 2026-12-30

## Overall objective

Turn Sushma Karki's existing portfolio code into a polished, accurate portfolio with curated
project content, a grounded portfolio assistant, and Vercel-ready build. Push the code to
`github.com/sushma343/my_portfolio`.

## Working repo

- Local root: this folder (git repo, branch `main`).
- Remote: `https://github.com/sushma343/my_portfolio.git`
- Source of the code: attached archive `sushma-karki/` (existing TanStack Start portfolio).
- Photo: `.cloud-attachments/...jpg` copied to `public/portrait.jpg`.

## Architecture and stack

- TanStack Start (React 19, TypeScript, Vite, SSR) + TanStack Router + TanStack Query.
- Tailwind CSS v4, shadcn/ui components, Lucide icons.
- Nitro server build (`.output/`), deployable on Vercel.
- Optional Supabase backend (projects CRUD, auth, storage, contact messages) — unchanged.
- NEW: static fallback project content so the public site works without Supabase.

## Source audit results

### Existing portfolio (attached `sushma-karki`)

- Worked: build, tests (8 tests), routing, SSR, admin dashboard (needs Supabase env), theme toggle.
- Needed: portrait placeholder, hard dependency on Supabase for projects/settings, missing
  Learning and Personal Interests sections, old skills list, placeholder hero text.
- Preserved: all routes, admin, auth, Supabase integration, design tokens, existing components.

### GitHub repositories of `sushma343` (public API)

| Repo                           | Content                                                                                                                | Used in portfolio    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `my_portfolio`                 | empty (size 0) at audit time                                                                                           | target remote        |
| `MamaMate-Pregnancy-Companion` | Django 4.2, 15 apps, RAG assistant with 600 health chunks                                                              | Project 1 (featured) |
| `NLP`                          | `movie recommendation/recommendation.ipynb` + MovieLens `movies.csv`, `ratings.csv`; item-item collaborative filtering | Project 3 (featured) |
| `wia-ai-ml-assignments`        | 18 notebooks (Python basics, OOP, NumPy, pandas, EDA)                                                                  | Project 8            |
| `Titanic_Survival_Predication` | EDA notebook                                                                                                           | Project 7            |
| `weather-project`              | Open-Meteo fetch + CSV + Matplotlib plot                                                                               | Project 6            |
| `Document-Classifier`          | empty repo                                                                                                             | not shown            |

### `WomenInAnimation2026/PythonwithAIMLBatch1` branch `sushma`

- GitHub API returns 404 (private or not accessible without auth). **Could not inspect.**
- Local attachments contained 3 notebooks from that work, now used:
  - `RNN_sentiment_Analysis.ipynb` — Twitter sentiment (English), 74,682 rows, 4 classes,
    SimpleRNN in PyTorch, 5 epochs, test accuracy **29.58%** (near chance). The prompt called
    this "Nepali Sentiment Analysis" and listed LSTM/Bi-LSTM/GRU/fine-tuned transformer, but
    the inspected notebook does not contain those. Not claimed on the site; listed as future work.
  - `Transformer_Implementation_Text_translation.ipynb` — custom PyTorch Transformer, English
    to Nepali, 300 epochs, example "he is a teacher" -> "उनी शिक्षक हुन्".
  - `movie_recommendation_project.ipynb` — user data analysis + feature engineering with
    RandomForest vs Dummy baseline; interest-to-genre movie matcher; no predictive signal found.

### Projects in the prompt that were NOT found

- ASL project (American Sign Language) — not in the public repos or attachments.
- Library Management System — not found.
- Netflix Data Analysis / ML project — not found (no Netflix dataset in accessible repos).
- Feature engineering: covered by `movie_recommendation_project.ipynb` (Project 5).

## Completed tasks

- [x] Audit of existing portfolio, all public repos, and attached notebooks.
- [x] Working repo set up from the attached portfolio, remote set to `my_portfolio`.
- [x] Hero with real portrait, full name, GitHub/LinkedIn/Email links.
- [x] Content updated: identity, about, skills (grouped by area, verified only), learning,
      personal interests, education.
- [x] New sections: Learning & Exploration (04), Personal Interests (07); section numbers updated.
- [x] Curated project data in `src/content/projects.ts`: 5 featured + 3 more, with problem,
      objectives, features, architecture, datasets, results, limitations, future work.
- [x] Static fallback in `src/lib/portfolio.server.ts` when Supabase is not configured.
- [x] RAG portfolio assistant:
  - knowledge base `src/content/knowledge.ts` (built from site and project content)
  - lexical IDF retrieval `src/lib/rag.ts`
  - API route `src/routes/api/chat.ts` (OpenAI-compatible provider via env; retrieval-only
    fallback without a key; prompt rules against guessing)
  - chat widget `src/components/site/ChatWidget.tsx` (suggested questions, history,
    loading, error, clear chat, source labels)
  - chatbot is a portfolio feature, not listed as a project.
- [x] `.env.example`, CI workflow, `AGENT_PROGRESS.md`.
- [x] Automatic knowledge sync: `scripts/sync-knowledge.ts` (`bun run sync:knowledge`)
      writes `src/content/synced-repos.ts` from the GitHub API; `src/content/knowledge.ts`
      adds a `:repo` chunk per repository; `.github/workflows/sync-knowledge.yml` runs it
      weekly, on manual run and when `projects.ts` or the script changes, and commits the
      result. Private repos (WomenInAnimation2026) are skipped until a token with read
      access is added as the workflow's `GITHUB_TOKEN` secret.
- [x] Local run of `bun run sync:knowledge`: 5 public repos synced
      (MamaMate, NLP, weather-project, Titanic, wia-ai-ml-assignments); WIA repo skipped (404).

## Tests performed

- `bun run build` -> success, route tree includes `/api/chat`.
- `bun run test` -> 3 files, 13 tests passed (including 5 new assistant tests).
- Production server (`PORT=3100 node .output/server/index.mjs`) checked with curl:
  - `/` 200, `/projects` 200, `/projects/mamamate-pregnancy-companion` 200,
    `/projects/sentiment-analysis-rnn` 200, `/sitemap.xml` 200, `/portrait.jpg` 200.
  - Home HTML contains name, portrait, Learning and Interests sections, project titles.
  - `POST /api/chat` with "Explain the MamaMate project" -> grounded answer from retrieved content.
  - `POST /api/chat` with unknown text -> "could not find" reply.
  - `POST /api/chat` with empty messages -> 400.
- Not tested: LLM provider path (no API key available), browser click-through of the chat
  panel, mobile view, admin dashboard (needs Supabase env).

## Deployment status

- NOT deployed. Vercel CLI is not installed and no Vercel token is present.
- Git push NOT done: no valid GitHub token is available (`~/.config/gh/hosts.yml` has no token;
  the GitHub app connector returned HTTP 400). The commit is ready locally.

## Missing configuration

- GitHub push access (token with repo scope) for `sushma343/my_portfolio`.
- Vercel account link/token for deployment.
- Optional LLM key for the assistant (e.g. `GROQ_API_KEY` or `LLM_API_KEY`).
- Optional Supabase env values to enable `/admin`.
- Resume PDF (upload from `/admin/resume` once Supabase is set up).

## Next steps

1. Push local `main` to `https://github.com/sushma343/my_portfolio.git`.
2. Import the repo in Vercel (framework preset: TanStack Start / Nitro detects Vercel).
3. Add env vars in Vercel: `GROQ_API_KEY` (or another provider) for the assistant.
4. Add a resume PDF and optional project screenshots.
5. If the `WomenInAnimation2026/...` `sushma` branch becomes accessible, verify the ASL,
   Library Management and Netflix projects and add accurate cards; also confirm if a
   Nepali dataset version of the sentiment notebook exists.

## Deploy and extra projects (2026-12-31)

- Pushed all commits to `sushma343/my_portfolio` with the GitHub CLI login.
- Added 4 audited projects from the `sushma` branch of
  `WomenInAnimation2026/PythonwithAIMLBatch1`: Nepali Sentiment Analysis (RNN 72.40%,
  LSTM 75.26%, Bi-LSTM 73.18%, GRU 72.14%, XLM-RoBERTa 80.21% test accuracy),
  ASL Hand Detection & Alphabet Classification (custom CNN 96.34%, YOLOv8n mAP@0.50 0.995),
  Library Management System (Python OOP), Car Dataset EDA & Feature Engineering.
- Featured set is now: MamaMate, Nepali Sentiment, ASL, Movie Recommendation, Transformer.
- Vercel CLI logged in as `sushmasince2026-3909`; project `my-portfolio` is linked to
  the GitHub repo. Production: https://my-portfolio-rho-seven-93.vercel.app
- Env var `GROQ_API_KEY` added to Production as a secret. Chat default model changed to
  `openai/gpt-oss-20b` (former `llama-3.3-70b-versatile` is no longer offered by Groq).
- Verified live: pages 200, `/api/chat` returns `mode: "llm"` with grounded answers.
- Scheduled sync workflow needs a `KNOWLEDGE_TOKEN` secret to read the
  WomenInAnimation2026 repo; without it those entries are skipped in the workflow.

## Interactive demos and copy update (2026-12-31)

- Removed the "honest about what my projects do and do not do yet" line from About and the
  "honest" wording from project descriptions.
- Rewrote descriptions for MamaMate, Nepali Sentiment, ASL, Movie Recommendation, Transformer,
  Feature Engineering and Library Management System. Removed all "600 chunks" mentions from
  MamaMate and the site; no chunk count is shown anywhere.
- MamaMate now has `demo_url` https://mamamate-delta.vercel.app and a "Try it" block on its page.
- Added "Try Demo" links on project cards for projects with a demo.
- Interactive demos on project pages:
  - Nepali Sentiment: RNN, LSTM, Bi-LSTM and GRU exported from the saved `.pt` checkpoints to
    ONNX (`public/models`, verified against PyTorch) and run in the browser with onnxruntime-web.
  - ASL: custom CNN (`mycnn_best.pth`) exported to ONNX and run in the browser on upload,
    webcam capture or sample dataset images. Verified: sample A -> A (90.1%).
  - Movie Recommendation: real precomputed top-10 and similar-movie results from the notebook
    method on the full MovieLens ratings file (`src/content/movie-demo.ts`).
  - Library Management System: browser version of the same rules with the CSV data
    (`library-logic.ts`, `library-demo.ts`).
  - MamaMate: live link card.
- Transformer has no saved weights in the notebook, so it has no runnable browser demo.
- Fixed chat API context to use `r.chunk.title` instead of `r.title`.
- Checks: tsc 0 errors, lint 0 errors (7 pre-existing warnings), tests 14 passed, build passed.
- Browser checks on local production server (1440px desktop): Projects page (12 cards, 5 Try
  Demo links, 1 Live Demo link), Nepali LSTM demo returned Negative 71.9%, ASL sample returned
  A 90.1%, Movie demo showed 10 user recommendations, Library issue/return enforced the
  3-book student limit and issued a book after return, chat widget returned a grounded answer.

## Final review, weather demo and personal RAG update (2026-12-31)

- Reviewed ONNX/WASM loading: the default onnxruntime-web bundle loaded the 29.5 MB
  WebGPU/JSEP WASM file. Switched to the WASM-only entry and added the
  `onnxruntime-web-use-extern-wasm` resolve condition. The site now loads only
  `/ort/ort-wasm-simd-threaded.mjs` + `/ort/ort-wasm-simd-threaded.wasm` (14.8 MB); the
  unused JSEP files and the duplicate hashed WASM copy are gone.
- Added `vercel.json` cache headers (one year, immutable) for `/models/*`, `/ort/*` and
  `/demo/asl/*`.
- Preloaded the Nepali and ASL models on demo mount with loading status. ASL now resets a
  failed session promise so retry works, and releases uploaded image object URLs.
- Added a live Weather demo (`WeatherDemo.tsx`): city dropdown, city search with Open-Meteo
  geocoding, 7-day forecast, current conditions, SVG max/min/avg temperature chart, daily
  cards, loading/error/retry. Weather project copy and workflow updated.
- Removed projects: Feature Engineering & User Data Analysis, Titanic Survival Analysis,
  Python & Data Analysis Assignments, Car Dataset EDA & Feature Engineering. Synced repo
  list refreshed (3 public repos). Remaining projects: 8 (5 featured, 6 demos).
- Updated site content: email sushmakarki961@gmail.com; removed "fig. 01" watermark; moved
  name below portrait; header brand is "Portfolio."; removed TanStack Start and changed
  "RNN / LSTM concepts" to "RNN / LSTM"; current exploring item is "Computer Vision";
  personal interests rewritten; footer no longer says "Built with care in Kathmandu."
- Added `public/resume.pdf` from the attached CV. Static fallback settings now include the
  resume; `/api/public/resume` redirects to `/resume.pdf` when Supabase is not configured.
- Added the `rag/` folder (`personal-knowledge.json`, `README.md`) and merged it into
  `src/content/knowledge.ts` with a generated projects overview and stale-repo filtering.
  Updated tokenizer (simple plural handling), chat prompt, widget suggestions, fallback
  text and RAG tests (15 tests).
- Verified locally (production build, browser 1440 desktop): Nepali LSTM Negative 71.9%;
  ASL sample B 97.3%; weather chart for Kathmandu and city search Paris; home header,
  portrait name, no fig. 01, footer, resume download (PDF 135,489 bytes); chat retrieval
  for based/live/likes/email/weather/projects; removed project URLs return 404.
- Checks: tsc 0 errors, lint 0 errors (7 warnings), tests 15 passed, build passed.

### Chat retrieval fix (2026-12-31)

- Removed `sushma` and `karki` from the stop words so "Who is Sushma Karki?" retrieves
  profile chunks. Added a fallback to the profile when a question has only stop words.
- Added study/hobbies/books wording to the personal knowledge base. Live chat now answers
  based/live/study/books/movies/contact questions.
