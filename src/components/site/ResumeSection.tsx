import { Download, ExternalLink, FileText } from "lucide-react";
import { RESUME_URL, type SiteSettings } from "@/lib/portfolio";
import { SectionHeading } from "./SectionHeading";

export function ResumeSection({ settings }: { settings: SiteSettings }) {
  const resume = settings.resume;
  return (
    <section id="resume" className="shell py-16 lg:py-24">
      <SectionHeading
        index="06"
        label="Resume"
        title="Interested in my background and technical journey?"
      >
        Explore my academic background, technical skills, projects, and learning experience through
        my resume.
      </SectionHeading>

      <div className="md:grid md:grid-cols-12">
        <div className="md:col-span-9 md:col-start-4">
          {resume ? (
            <>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={`${RESUME_URL}?download=1`}
                  download={resume.file_name}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <Download className="size-4" aria-hidden />
                  Download Resume
                </a>
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-foreground/25 px-6 text-sm font-medium hover:border-foreground hover:bg-surface"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  View Resume
                </a>
              </div>
              {resume.updated_at ? (
                <p className="mt-3 font-mono text-xs text-muted-foreground">
                  PDF · updated{" "}
                  {new Date(resume.updated_at).toLocaleDateString("en-GB", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    timeZone: "UTC",
                  })}
                </p>
              ) : null}
              {/* Inline preview on larger screens; phones use the View button instead. */}
              <object
                data={`${RESUME_URL}#view=FitH`}
                type="application/pdf"
                aria-label="Resume preview"
                className="mt-8 hidden h-[44rem] w-full rounded-sm border border-border bg-surface md:block"
              >
                <p className="p-6 text-sm text-muted-foreground">
                  Your browser cannot preview PDFs here. Use the View Resume button above.
                </p>
              </object>
            </>
          ) : (
            <div className="flex items-start gap-4 rounded-sm border border-dashed border-input bg-surface p-6">
              <FileText className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
              <div>
                <p className="font-medium">Resume available soon</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  My resume is being prepared and will be available to view and download here
                  shortly.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
