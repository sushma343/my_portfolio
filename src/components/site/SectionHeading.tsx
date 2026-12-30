import type { ReactNode } from "react";

/** Numbered editorial heading shared by every home-page section. */
export function SectionHeading({
  index,
  label,
  title,
  children,
}: {
  index: string;
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-10 grid gap-4 border-t border-border pt-6 md:mb-14 md:grid-cols-12">
      <p className="eyebrow text-muted-foreground md:col-span-3">
        <span className="text-brand">{index}</span> / {label}
      </p>
      <div className="md:col-span-9">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h2>
        {children ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {children}
          </p>
        ) : null}
      </div>
    </header>
  );
}
