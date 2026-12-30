import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import {
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  PlusSquare,
  Settings,
} from "lucide-react";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { supabase } from "@/integrations/supabase/client";
import { checkAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  // UI gate only: every admin server function re-checks the role itself.
  beforeLoad: async () => {
    const { isAdmin } = await checkAdmin();
    return { isAdmin };
  },
  head: () => ({
    meta: [{ title: "Admin — Sushma" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban, exact: true },
  { to: "/admin/projects/new", label: "Add Project", icon: PlusSquare, exact: true },
  { to: "/admin/resume", label: "Resume", icon: FileText, exact: true },
  { to: "/admin/messages", label: "Messages", icon: Inbox, exact: true },
  { to: "/admin/settings", label: "Settings", icon: Settings, exact: true },
] as const;

function AdminLayout() {
  const { isAdmin, userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface px-4">
        <div className="max-w-sm rounded-sm border border-border bg-card p-6 text-center">
          <h1 className="text-xl font-semibold">Not authorised</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This account does not have administrator access.
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-5 inline-flex h-10 items-center rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Sign out
          </button>
        </div>
      </main>
    );
  }

  const item =
    "flex h-10 shrink-0 items-center gap-3 rounded-sm px-3 text-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground";
  const activeItem = "bg-background text-foreground shadow-xs ring-1 ring-border";

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-b border-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-4">
          <div className="min-w-0">
            <p className="font-semibold tracking-tight">
              Sushma<span className="text-brand">.</span>{" "}
              <span className="eyebrow text-muted-foreground">Admin</span>
            </p>
            <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
          </div>
          <ThemeToggle />
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible"
        >
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.exact }}
              className={item}
              activeProps={{ className: activeItem }}
            >
              <n.icon className="size-4" aria-hidden />
              {n.label}
            </Link>
          ))}
          <a href="/" target="_blank" rel="noreferrer" className={item}>
            <ExternalLink className="size-4" aria-hidden />
            View site
          </a>
          <button type="button" onClick={() => void signOut()} className={`${item} lg:mt-auto`}>
            <LogOut className="size-4" aria-hidden />
            Logout
          </button>
        </nav>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-4xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
