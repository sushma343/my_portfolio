import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ProjectScreenshot } from "@/lib/portfolio";

/** Responsive screenshot grid; selecting an image opens it larger. */
export function ImageGallery({ images, title }: { images: ProjectScreenshot[]; title: string }) {
  const [open, setOpen] = useState<ProjectScreenshot | null>(null);
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {images.map((img, i) => (
          <li key={img.url}>
            <figure>
              <button
                type="button"
                onClick={() => setOpen(img)}
                className="block w-full overflow-hidden rounded-sm border border-border bg-surface"
                aria-label={`Enlarge screenshot ${i + 1}${img.caption ? `: ${img.caption}` : ""}`}
              >
                <img
                  src={img.url}
                  alt={img.caption || `${title} — screenshot ${i + 1}`}
                  width={1600}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </button>
              {img.caption ? (
                <figcaption className="mt-2 font-mono text-xs text-muted-foreground">
                  {img.caption}
                </figcaption>
              ) : null}
            </figure>
          </li>
        ))}
      </ul>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-5xl p-3 sm:p-4">
          <DialogTitle className="sr-only">{title} screenshot</DialogTitle>
          <DialogDescription className="sr-only">
            {open?.caption || "Enlarged project screenshot"}
          </DialogDescription>
          {open ? (
            <img
              src={open.url}
              alt={open.caption || `${title} screenshot`}
              className="max-h-[80vh] w-full rounded-sm object-contain"
            />
          ) : null}
          {open?.caption ? (
            <p className="font-mono text-xs text-muted-foreground">{open.caption}</p>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
