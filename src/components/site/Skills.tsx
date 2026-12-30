import { skillGroups } from "@/content/site";
import { SectionHeading } from "./SectionHeading";

export function Skills() {
  return (
    <section id="skills" className="bg-surface">
      <div className="shell py-16 lg:py-24">
        <SectionHeading index="02" label="Skills" title="Technical skills">
          The languages, concepts and tools I have studied and worked with so far.
        </SectionHeading>
        <div className="md:grid md:grid-cols-12">
          <dl className="border-b border-border md:col-span-9 md:col-start-4">
            {skillGroups.map((group) => (
              <div
                key={group.title}
                className="grid gap-3 border-t border-border py-5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6"
              >
                <dt className="text-sm font-medium">{group.title}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-sm border border-border bg-background px-2.5 py-1.5 font-mono text-[0.78rem] leading-none"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
