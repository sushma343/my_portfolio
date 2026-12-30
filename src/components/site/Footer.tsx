import { Link } from "@tanstack/react-router";
import { navSections, person } from "@/content/site";
import type { SiteSettings } from "@/lib/portfolio";

export function Footer({ settings }: { settings: SiteSettings }) {
  const links = [
    { label: "GitHub", href: settings.github_url || person.github },
    { label: "LinkedIn", href: person.linkedin },
    { label: "Email", href: `mailto:${settings.contact_email || person.email}` },
  ];
  return (
    <footer className="border-t border-border bg-surface">
      <div className="shell grid gap-10 py-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-lg font-semibold tracking-tight">
            {person.name}
            <span className="text-brand">.</span>
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {person.identity}
          </p>
          <p className="eyebrow mt-4 text-muted-foreground">{person.location}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-4">
          <p className="eyebrow mb-3 text-muted-foreground">Sections</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {navSections.map((s) => (
              <li key={s.id}>
                <Link to="/" hash={s.id} className="text-foreground/80 hover:text-brand">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow mb-3 text-muted-foreground">Elsewhere</p>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="text-foreground/80 hover:text-brand"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="shell py-4 font-mono text-xs text-muted-foreground">
          © {new Date().getFullYear()} {person.name}. Built with care in Kathmandu.
        </p>
      </div>
    </footer>
  );
}
