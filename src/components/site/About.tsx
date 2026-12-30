import { about } from "@/content/site";
import { SectionHeading } from "./SectionHeading";
import { Tag } from "./Tag";

export function About() {
  const [lead, ...rest] = about.paragraphs;
  return (
    <section id="about" className="shell py-16 lg:py-24">
      <SectionHeading
        index="01"
        label="About"
        title="Curious about how intelligent systems actually work."
      />
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7 md:col-start-4">
          <p className="text-xl leading-relaxed text-foreground sm:text-2xl sm:leading-relaxed">
            {lead}
          </p>
          <div className="mt-6 space-y-5 text-base leading-relaxed text-muted-foreground">
            {rest.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-9 md:col-start-4">
          <div>
            <h3 className="eyebrow text-muted-foreground">Areas of interest</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {about.interests.map((i) => (
                <li key={i}>
                  <Tag>{i}</Tag>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
