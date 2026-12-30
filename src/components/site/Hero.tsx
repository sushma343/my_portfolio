import { Link } from "@tanstack/react-router";
import { ArrowRight, Download, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { person } from "@/content/site";
import { RESUME_URL, type SiteSettings } from "@/lib/portfolio";

const primaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";
const outlineBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-foreground/25 px-6 text-sm font-medium transition-colors hover:border-foreground hover:bg-surface";
const iconLink =
  "inline-flex h-10 items-center gap-2 rounded-sm px-2 text-sm text-muted-foreground transition-colors hover:text-brand";

export function Hero({ settings }: { settings: SiteSettings }) {
  const github = settings.github_url || person.github;
  const email = settings.contact_email || person.email;
  return (
    <section id="home" className="shell pb-20 pt-12 sm:pt-16 lg:pb-28 lg:pt-24">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-brand" aria-hidden />
              {person.location}
            </span>
            <span aria-hidden className="hidden sm:inline">
              ·
            </span>
            <span>Computer Engineering Graduate</span>
          </p>

          <h1 className="mt-6 text-[2.5rem] font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-[4.25rem]">
            <span className="block">{person.headline}</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {person.intro}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/" hash="projects" className={primaryBtn}>
              Explore Projects
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            {settings.resume ? (
              <a
                href={`${RESUME_URL}?download=1`}
                download={settings.resume.file_name}
                className={outlineBtn}
              >
                <Download className="size-4" aria-hidden />
                Download Resume
              </a>
            ) : (
              <Link to="/" hash="contact" className={outlineBtn}>
                Get in Touch
              </Link>
            )}
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-5">
            <li>
              <a href={github} target="_blank" rel="noreferrer" className={iconLink}>
                <Github className="size-4" aria-hidden />
                GitHub
              </a>
            </li>
            <li>
              <a href={person.linkedin} target="_blank" rel="noreferrer" className={iconLink}>
                <Linkedin className="size-4" aria-hidden />
                LinkedIn
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`} className={iconLink}>
                <Mail className="size-4" aria-hidden />
                Email
              </a>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-5">
          <div className="mx-auto max-w-sm lg:ml-auto lg:mr-0">
            <figure className="relative aspect-[4/5] overflow-hidden rounded-sm border border-border bg-surface">
              <img
                src="/portrait.jpg"
                alt="Portrait of Sushma Karki"
                width={500}
                height={625}
                fetchPriority="high"
                className="size-full object-cover object-top"
              />
            </figure>

            <div className="mt-4">
              <p className="text-2xl font-semibold tracking-tight">{person.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{person.identity}</p>
            </div>

            <div className="mt-4 rounded-sm border border-border bg-card p-4 font-mono text-[0.8rem] leading-relaxed">
              <p>
                <span className="text-brand">$</span> whoami
              </p>
              <p className="text-muted-foreground">sushma karki — computer engineering graduate</p>
              <p className="mt-2">
                <span className="text-brand">$</span> cat interests.txt
              </p>
              <p className="text-muted-foreground">ai · ml · nlp · llms · rag · computer vision</p>
              <p className="mt-2">
                <span className="text-brand">$</span> cat now.txt
              </p>
              <p className="text-muted-foreground">learning by building — one project at a time</p>
              <p className="text-muted-foreground">
                sushma karki — computer engineering graduate, aspiring ai/ml engineer
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
