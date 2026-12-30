import { learning, learningNow } from "@/content/site";
import { SectionHeading } from "./SectionHeading";
import { Tag } from "./Tag";

export function Learning() {
  return (
    <section id="learning" className="shell py-16 lg:py-24">
      <SectionHeading index="04" label="Learning" title="Learning and exploration">
        {learning.intro}
      </SectionHeading>
      <div className="md:grid md:grid-cols-12">
        <ol className="border-b border-border md:col-span-9 md:col-start-4">
          {learning.items.map((item, i) => (
            <li
              key={item.title}
              className="grid gap-3 border-t border-border py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6"
            >
              <span className="eyebrow pt-1 text-brand">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-10 md:grid md:grid-cols-12">
        <div className="md:col-span-9 md:col-start-4">
          <h3 className="eyebrow text-muted-foreground">{learningNow.title}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {learningNow.items.map((item) => (
              <li key={item}>
                <Tag>{item}</Tag>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
