import { education } from "@/content/site";
import { SectionHeading } from "./SectionHeading";
import { Tag } from "./Tag";

export function Education() {
  return (
    <section id="education" className="bg-surface">
      <div className="shell py-16 lg:py-24">
        <SectionHeading index="05" label="Education" title="Academic background" />
        <ol className="md:grid md:grid-cols-12">
          {education.map((e) => (
            <li
              key={e.degree}
              className="grid gap-4 border-y border-border py-8 md:col-span-9 md:col-start-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-8"
            >
              <div>
                <p className="font-mono text-sm">{e.period}</p>
                <p className="eyebrow mt-2 inline-flex items-center gap-2 text-muted-foreground">
                  <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                  {e.status}
                </p>
              </div>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{e.degree}</h3>
                <p className="mt-1 text-base">{e.institution}</p>
                <p className="text-sm text-muted-foreground">{e.location}</p>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  {e.summary}
                </p>
                {e.coursework.length > 0 ? (
                  <div className="mt-5">
                    <h4 className="eyebrow text-muted-foreground">Relevant coursework</h4>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {e.coursework.map((c) => (
                        <li key={c}>
                          <Tag>{c}</Tag>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
