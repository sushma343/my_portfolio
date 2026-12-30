import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/button";
import { adminSetResume } from "@/lib/admin.functions";
import { RESUME_URL } from "@/lib/portfolio";
import { adminSettingsQuery } from "@/lib/queries";
import { uploadResumeFile } from "@/lib/uploads";

export const Route = createFileRoute("/_authenticated/admin/resume")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminSettingsQuery),
  component: ResumeAdmin,
});

function ResumeAdmin() {
  const { data: settings } = useSuspenseQuery(adminSettingsQuery);
  const queryClient = useQueryClient();
  const setResume = useServerFn(adminSetResume);
  const [uploading, setUploading] = useState(false);

  const mutation = useMutation({
    mutationFn: setResume,
    onSuccess: async (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      await queryClient.invalidateQueries();
      toast.success("Resume saved");
    },
    onError: () => toast.error("The resume could not be saved"),
  });

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadResumeFile(file);
      mutation.mutate({ data: { file: uploaded } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const busy = uploading || mutation.isPending;
  return (
    <>
      <AdminHeader
        title="Resume Management"
        description="The public site always uses the file uploaded here."
      />
      <div className="rounded-sm border border-border bg-card p-5">
        <h2 className="font-medium">Current resume</h2>
        {settings.resume ? (
          <>
            <p className="mt-2 break-words font-mono text-sm">{settings.resume.file_name}</p>
            {settings.resume.updated_at ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Uploaded {new Date(settings.resume.updated_at).toLocaleString()}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={RESUME_URL} target="_blank" rel="noreferrer">
                  <ExternalLink /> View
                </a>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => mutation.mutate({ data: { file: null } })}
              >
                Remove resume
              </Button>
            </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No resume uploaded. Visitors see “Resume available soon”.
          </p>
        )}
      </div>

      <div className="mt-6 rounded-sm border border-dashed border-input bg-card p-5">
        <h2 className="font-medium">{settings.resume ? "Replace resume" : "Upload resume"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">PDF only, up to 10 MB.</p>
        <label className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-sm bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Upload className="size-4" aria-hidden />
          {busy ? "Uploading…" : "Choose PDF"}
          <input
            type="file"
            accept="application/pdf"
            className="sr-only"
            disabled={busy}
            aria-label="Choose resume PDF"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </>
  );
}
