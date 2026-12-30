import type { ReactNode } from "react";

export const fieldClass =
  "h-10 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-foreground disabled:opacity-60";

export const buttonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60";

export const ghostButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-sm border border-foreground/25 px-4 text-sm font-medium hover:border-foreground disabled:cursor-not-allowed disabled:opacity-60";

/** Shared frame for project demos. The id matches the "Try it" link in the page TOC. */
export function DemoFrame({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id="demo" aria-labelledby="demo-title" className="mt-10 scroll-mt-24">
      <div className="rounded-sm border border-border bg-surface p-5 sm:p-8">
        <p className="eyebrow text-brand">Try it yourself</p>
        <h2 id="demo-title" className="mt-2 text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        <div className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{intro}</div>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}

export function DemoError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-4 rounded-sm border border-brand/40 bg-accent px-4 py-3 text-sm text-foreground"
    >
      {message}
    </p>
  );
}

export function Bar({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 1000) / 10;
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-muted-foreground">{pct.toFixed(1)}%</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-sm bg-background">
        <div
          className="h-full rounded-sm bg-brand transition-[width] duration-300"
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </div>
    </div>
  );
}
