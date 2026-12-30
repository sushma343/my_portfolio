import { supabase } from "@/integrations/supabase/client";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_RESUME_BYTES, MEDIA_PREFIX } from "./portfolio";

/** Browser-side upload helpers. Storage rules only accept these from the signed-in administrator. */

export async function uploadProjectImage(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Please choose a PNG, JPG or WebP image.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 5 MB or smaller.");
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("project-media")
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error("The image could not be uploaded.");
  return `${MEDIA_PREFIX}${path}`;
}

export async function uploadResumeFile(file: File): Promise<{ path: string; name: string }> {
  if (file.type !== "application/pdf") throw new Error("Please choose a PDF file.");
  if (file.size > MAX_RESUME_BYTES) throw new Error("The resume must be 10 MB or smaller.");
  const path = `resume-${crypto.randomUUID()}.pdf`;
  const { error } = await supabase.storage
    .from("resume")
    .upload(path, file, { contentType: "application/pdf" });
  if (error) throw new Error("The resume could not be uploaded.");
  return { path, name: file.name.slice(0, 150) };
}
