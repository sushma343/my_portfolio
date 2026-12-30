import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Send } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema } from "@/lib/portfolio";
import { submitContact } from "@/lib/public.functions";

type Fields = "name" | "email" | "subject" | "message";
const empty = { name: "", email: "", subject: "", message: "" };

export function ContactForm() {
  const [values, setValues] = useState(empty);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const startedAt = useRef<number | null>(null);
  const send = useServerFn(submitContact);

  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (result) => {
      if (result.ok) {
        setSent(true);
        setValues(empty);
      } else {
        setFailure(result.error);
      }
    },
    onError: () =>
      setFailure("Your message could not be sent. Please try again or email me directly."),
  });

  function set(field: Fields, value: string) {
    if (startedAt.current === null) startedAt.current = Date.now();
    setValues((v) => ({ ...v, [field]: value }));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFailure(null);
    const parsed = contactSchema.safeParse({
      ...values,
      website,
      elapsedMs: Date.now() - (startedAt.current ?? Date.now()),
    });
    if (!parsed.success) {
      const next: Partial<Record<Fields, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "subject" || key === "message") {
          next[key] ??= issue.message;
        }
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  }

  if (sent) {
    return (
      <div role="status" className="rounded-sm border border-border bg-card p-6">
        <CheckCircle2 className="size-6 text-brand" aria-hidden />
        <p className="mt-3 text-lg font-medium">Thank you — your message has been sent.</p>
        <p className="mt-1 text-sm text-muted-foreground">I'll read it and get back to you.</p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            startedAt.current = null;
          }}
          className="mt-4 text-sm font-medium text-brand underline-offset-4 hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  const field = (name: Fields, label: string, type = "text", autoComplete?: string) => (
    <div>
      <Label htmlFor={`contact-${name}`}>{label}</Label>
      <Input
        id={`contact-${name}`}
        name={name}
        type={type}
        value={values[name]}
        onChange={(e) => set(name, e.target.value)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `contact-${name}-error` : undefined}
        {...(autoComplete ? { autoComplete } : {})}
        className="mt-1.5 h-11 bg-background"
      />
      {errors[name] ? (
        <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-destructive">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label="Contact form">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "Name", "text", "name")}
        {field("email", "Email", "email", "email")}
      </div>
      {field("subject", "Subject")}
      <div>
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className="mt-1.5 bg-background"
        />
        {errors.message ? (
          <p id="contact-message-error" className="mt-1.5 text-sm text-destructive">
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Spam trap: hidden from people, tempting to bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      {failure ? (
        <p
          role="alert"
          className="rounded-sm border border-destructive/40 p-3 text-sm text-destructive"
        >
          {failure}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        <Send className="size-4" aria-hidden />
        {mutation.isPending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
