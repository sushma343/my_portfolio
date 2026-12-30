import { createFileRoute } from "@tanstack/react-router";

/** Serves the current resume PDF chosen in the admin dashboard. `?download=1` forces a download. */
export const Route = createFileRoute("/api/public/resume")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const download = new URL(request.url).searchParams.get("download") === "1";
        const configured = Boolean(
          process.env["SUPABASE_URL"] && process.env["SUPABASE_PUBLISHABLE_KEY"],
        );
        if (!configured) {
          return new Response(null, {
            status: 302,
            headers: { Location: "/resume.pdf", "Cache-Control": "public, max-age=300" },
          });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: settings } = await supabaseAdmin
          .from("site_settings")
          .select("resume_path, resume_file_name")
          .maybeSingle();
        if (!settings?.resume_path) {
          return new Response("The resume is not available yet.", { status: 404 });
        }
        const { data, error } = await supabaseAdmin.storage
          .from("resume")
          .download(settings.resume_path);
        if (error || !data)
          return new Response("The resume is not available yet.", { status: 404 });
        const fileName = (settings.resume_file_name ?? "resume.pdf").replace(
          /[^A-Za-z0-9._ -]/g,
          "_",
        );
        return new Response(data, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${fileName}"`,
            "Cache-Control": "public, max-age=60",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
