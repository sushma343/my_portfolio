import { Link, useRouterState } from "@tanstack/react-router";
import { Download, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navSections, person } from "@/content/site";
import { RESUME_URL, type SiteSettings } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

/** Highlights the home-page section currently in view. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string>("home");
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // The current section is the last one whose top has passed under the sticky bar.
      let current: string = navSections[0].id;
      for (const s of navSections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 140) current = s.id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = navSections[navSections.length - 1]?.id ?? current;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);
  return active;
}

export function Navbar({ settings }: { settings: SiteSettings }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });
  const onHome = pathname === "/";
  const activeSection = useActiveSection(onHome);
  const active = onHome ? activeSection : pathname.startsWith("/projects") ? "projects" : "";
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  // Scroll to the section named in the address (e.g. /#contact), also when arriving
  // from another page, where the section appears a moment after navigation.
  useEffect(() => {
    if (!onHome || !hash) return;
    let tries = 0;
    let frame = requestAnimationFrame(function attempt() {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView();
      else if (tries++ < 60) frame = requestAnimationFrame(attempt);
    });
    return () => cancelAnimationFrame(frame);
  }, [onHome, hash]);

  /** Clicking the section that is already in the address still scrolls back to it. */
  const scrollTo = (id: string) => {
    setOpen(false);
    if (onHome && hash === id) document.getElementById(id)?.scrollIntoView();
  };

  const resumeCta = settings.resume ? (
    <a
      href={`${RESUME_URL}?download=1`}
      download={settings.resume.file_name}
      className="inline-flex h-10 items-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
    >
      <Download className="size-4" aria-hidden />
      Download Resume
    </a>
  ) : (
    <Link
      to="/"
      hash="resume"
      onClick={() => setOpen(false)}
      className="inline-flex h-10 items-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
    >
      Resume
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          hash="home"
          className="flex min-w-0 items-baseline gap-2 font-semibold tracking-tight"
        >
          <span className="text-lg">
            {person.name}
            <span className="text-brand">.</span>
          </span>
          <span className="eyebrow hidden truncate text-muted-foreground xl:inline">
            {person.shortIdentity}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navSections.map((s) => (
              <li key={s.id}>
                <Link
                  to="/"
                  hash={s.id}
                  onClick={() => scrollTo(s.id)}
                  activeOptions={{ includeHash: true, exact: true }}
                  data-active={active === s.id ? "true" : undefined}
                  className={cn(
                    "relative inline-flex h-10 items-center px-3 text-sm text-muted-foreground transition-colors hover:text-foreground",
                    active === s.id &&
                      "text-foreground after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:bg-brand",
                  )}
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden sm:block">{resumeCta}</div>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-sm border border-border lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-t border-border bg-background lg:hidden"
        >
          <ul className="shell py-2">
            {navSections.map((s, i) => (
              <li key={s.id} className="border-b border-border last:border-b-0">
                <Link
                  to="/"
                  hash={s.id}
                  onClick={() => scrollTo(s.id)}
                  activeOptions={{ includeHash: true, exact: true }}
                  data-active={active === s.id ? "true" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-4 text-base",
                    active === s.id ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span className="eyebrow w-6 text-brand">{String(i + 1).padStart(2, "0")}</span>
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="shell pb-4 sm:hidden">{resumeCta}</div>
        </nav>
      ) : null}
    </header>
  );
}
