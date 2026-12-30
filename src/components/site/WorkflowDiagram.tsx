import { ArrowDown } from "lucide-react";

/** Vertical step-by-step pipeline (for example, a RAG workflow). */
export function WorkflowDiagram({ steps }: { steps: string[] }) {
  return (
    <ol className="mx-auto flex max-w-sm flex-col items-stretch" aria-label="Workflow steps">
      {steps.map((step, i) => (
        <li key={`${i}-${step}`} className="flex flex-col items-center">
          {i > 0 ? <ArrowDown className="my-1.5 size-4 text-brand" aria-hidden /> : null}
          <div className="grid w-full grid-cols-[2.5rem_minmax(0,1fr)] items-center rounded-sm border border-border bg-background">
            <span className="eyebrow border-r border-border py-3 text-center text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="px-4 py-3 text-sm font-medium">{step}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
