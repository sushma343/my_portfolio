import { Download, Github, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { person } from "@/content/site";
import { RESUME_URL, type SiteSettings } from "@/lib/portfolio";
import { ContactForm } from "./ContactForm";
import { SectionHeading } from "./SectionHeading";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-4 border-t border-border py-4">
      <span className="mt-0.5 text-brand">{icon}</span>
      <div className="min-w-0">
        <p className="eyebrow text-muted-foreground">{label}</p>
        <div className="mt-1 break-words text-base">{children}</div>
      </div>
    </li>
  );
}

const link = "underline-offset-4 hover:text-brand hover:underline";

export function ContactSection({ settings }: { settings: SiteSettings }) {
  return (
    <section id="contact" className="bg-surface">
      <div className="shell py-16 lg:py-24">
        <SectionHeading index="08" label="Contact" title="Let's get in touch.">
          Open to conversations about AI and machine learning, opportunities, and collaboration.
        </SectionHeading>
        <div className="grid gap-12 md:grid-cols-12">
          <ul className="border-b border-border md:col-span-5 md:self-start">
            <Row icon={<Mail className="size-5" aria-hidden />} label="Email">
              <a href={`mailto:${settings.contact_email || person.email}`} className={link}>
                {settings.contact_email || person.email}
              </a>
            </Row>
            <Row icon={<Phone className="size-5" aria-hidden />} label="Phone">
              <a href={`tel:${person.phone}`} className={link}>
                {person.phoneDisplay}
              </a>
            </Row>
            <Row icon={<Linkedin className="size-5" aria-hidden />} label="LinkedIn">
              <a href={person.linkedin} target="_blank" rel="noreferrer" className={link}>
                linkedin.com/in/sushma-karki-359429320
              </a>
            </Row>
            <Row icon={<Github className="size-5" aria-hidden />} label="GitHub">
              <a
                href={settings.github_url || person.github}
                target="_blank"
                rel="noreferrer"
                className={link}
              >
                {(settings.github_url || person.github).replace(/^https?:\/\//, "")}
              </a>
            </Row>
            <Row icon={<MapPin className="size-5" aria-hidden />} label="Location">
              {person.location}
            </Row>
            {settings.resume ? (
              <Row icon={<Download className="size-5" aria-hidden />} label="Resume">
                <a
                  href={`${RESUME_URL}?download=1`}
                  download={settings.resume.file_name}
                  className={link}
                >
                  Download resume (PDF)
                </a>
              </Row>
            ) : null}
          </ul>
          <div className="relative md:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
