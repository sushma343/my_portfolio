import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong while loading the content. Please try again.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
            className="inline-flex h-10 items-center rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-sm border border-input px-4 text-sm font-medium"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ProjectNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow text-brand">404</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Project not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This project doesn't exist or isn't published.
        </p>
        <Link
          to="/projects"
          className="mt-6 inline-flex h-10 items-center rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Back to Projects
        </Link>
      </div>
    </div>
  );
}
