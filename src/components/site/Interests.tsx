import { personalInterests } from "@/content/site";
import { SectionHeading } from "./SectionHeading";

export function Interests() {
  return (
    <section id="interests" className="bg-surface">
      <div className="shell py-16 lg:py-24">
        <SectionHeading index="07" label="Interests" title="Beyond engineering" />
        <ul className="grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {personalInterests.map((item) => (
            <li key={item.title} className="bg-background p-6">
              <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
