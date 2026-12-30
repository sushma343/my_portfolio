import { MessageSquare, Send, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; sources?: string[] | undefined };

const SUGGESTIONS = [
  "Who is Sushma Karki?",
  "Does Sushma like tea or coffee?",
  "What projects has she built?",
  "How can I contact Sushma?",
];

const WELCOME: Msg = {
  role: "assistant",
  content:
    "Hi! I'm Sushma's portfolio assistant. Ask me about her background, projects, skills, interests (tea, coffee, books, movies, music, hiking) or contact details.",
};

/** Floating portfolio assistant. Answers are grounded in the site's knowledge base. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;
    setError(null);
    setInput("");
    const history: Msg[] = [
      ...messages.filter((m) => m !== WELCOME),
      { role: "user", content: question },
    ];
    setMessages([...messages, { role: "user", content: question }]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const json = (await res.json()) as { answer?: string; sources?: string[]; error?: string };
      if (!res.ok || !json.answer) throw new Error(json.error || "The assistant could not answer.");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: json.answer as string, sources: json.sources },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([WELCOME]);
    setError(null);
    setInput("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close portfolio assistant" : "Ask the portfolio assistant"}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-50 inline-flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
      >
        {open ? (
          <X className="size-5" aria-hidden />
        ) : (
          <MessageSquare className="size-5" aria-hidden />
        )}
      </button>

      {open ? (
        <section
          aria-label="Portfolio assistant"
          className="fixed bottom-20 right-4 z-50 flex max-h-[70vh] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-sm border border-border bg-background shadow-xl"
        >
          <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
            <div>
              <p className="text-sm font-semibold tracking-tight">Ask about Sushma</p>
              <p className="eyebrow text-muted-foreground">Portfolio assistant</p>
            </div>
            <button
              type="button"
              onClick={clearChat}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm px-2 text-xs text-muted-foreground hover:text-brand"
              aria-label="Clear chat"
            >
              <Trash2 className="size-3.5" aria-hidden />
              Clear
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[90%] whitespace-pre-line rounded-sm px-3 py-2 text-sm leading-relaxed",
                  m.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "border border-border bg-surface text-foreground",
                )}
              >
                {m.content}
                {m.role === "assistant" && m.sources && m.sources.length > 0 ? (
                  <p className="mt-2 border-t border-border pt-1.5 font-mono text-[0.68rem] text-muted-foreground">
                    Sources: {m.sources.join(", ")}
                  </p>
                ) : null}
              </div>
            ))}
            {loading ? (
              <div className="inline-flex max-w-[90%] items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-sm text-muted-foreground">
                <span className="size-1.5 animate-pulse rounded-full bg-brand" aria-hidden />
                Looking through the portfolio...
              </div>
            ) : null}
            {error ? (
              <p
                role="alert"
                className="rounded-sm border border-destructive/40 bg-background px-3 py-2 text-xs text-destructive"
              >
                {error}
              </p>
            ) : null}
          </div>

          {messages.length <= 1 ? (
            <div className="flex flex-wrap gap-1.5 border-t border-border px-3 pt-3">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="rounded-sm border border-border px-2 py-1.5 text-left font-mono text-[0.68rem] text-muted-foreground hover:border-foreground hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          ) : null}

          <form
            className="flex items-center gap-2 border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              aria-label="Your question"
              maxLength={500}
              className="h-10 min-w-0 flex-1 rounded-sm border border-input bg-background px-3 text-sm text-foreground"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="inline-flex size-10 items-center justify-center rounded-sm bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
            >
              <Send className="size-4" aria-hidden />
            </button>
          </form>
        </section>
      ) : null}
    </>
  );
}
