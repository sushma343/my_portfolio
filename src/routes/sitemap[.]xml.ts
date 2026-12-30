import { createFileRoute } from "@tanstack/react-router";
import { fetchPublishedProjects } from "@/lib/portfolio.server";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const projects = await fetchPublishedProjects().catch(() => []);
        const urls = [
          `  <url><loc>${origin}/</loc></url>`,
          `  <url><loc>${origin}/projects</loc></url>`,
          ...projects.map(
            (p) =>
              `  <url><loc>${origin}/projects/${p.slug}</loc><lastmod>${p.updated_at.slice(0, 10)}</lastmod></url>`,
          ),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
