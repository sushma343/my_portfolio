# Portfolio RAG folder

This folder holds the personal knowledge base for the portfolio chatbot.

## Files

- `personal-knowledge.json` — short text chunks about Sushma: personal details, education,
  interests (tea, coffee, books, movies, music, nature), technical interests, career goals,
  resume experience, contact links and earlier projects. The site imports this file in
  `src/content/knowledge.ts`, so the chatbot and the website share the same facts.
- `README.md` — this file.

## How the chatbot uses it

1. `src/content/knowledge.ts` combines these chunks with the profile, skills, learning,
   education, contact and project content from `src/content/projects.ts` and
   `src/content/site.ts`. It also adds one chunk per project and a projects overview.
2. `src/lib/rag.ts` tokenises the chunks and scores them with IDF term overlap.
3. `src/routes/api/chat.ts` retrieves the top matching chunks, builds a context block and
   sends it to the configured LLM. Without an API key, it returns a grounded extract from
   the retrieved chunks instead.
4. `src/components/site/ChatWidget.tsx` shows the chat panel, sources and suggested
   questions.

## How to update

Edit `personal-knowledge.json` and add a chunk with `id`, `title`, `source` and `text`.
Keep the facts accurate and do not add private details such as phone numbers, home
addresses or passwords. Then run `bun run test` and `bun run build`.
