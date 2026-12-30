import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import type { InferenceSession } from "onnxruntime-web";
import { nepaliDemoExamples, nepaliDemoLabels, nepaliDemoModels } from "@/content/nepali-demo";
import { loadOrt, softmax } from "@/lib/onnx-client";
import { cn } from "@/lib/utils";
import { Bar, buttonClass, DemoError, DemoFrame, ghostButtonClass } from "./DemoFrame";

type ModelKey = (typeof nepaliDemoModels)[number]["key"];

const TOKEN_RE = /[\u0900-\u0963\u0966-\u097F\u200c\u200d]+|[a-z_]+|[0-9]+|[^\s]/gu;
const MAX_LENGTH = 100;

const sessionCache = new Map<ModelKey, InferenceSession>();
let vocabCache: Record<string, number> | null = null;

async function getVocab() {
  if (!vocabCache) {
    const res = await fetch("/models/nepali-vocab.json");
    if (!res.ok) throw new Error("Could not load the vocabulary file.");
    vocabCache = (await res.json()) as Record<string, number>;
  }
  return vocabCache;
}

async function getSession(key: ModelKey) {
  const cached = sessionCache.get(key);
  if (cached) return cached;
  const ort = await loadOrt();
  const session = await ort.InferenceSession.create(`/models/nepali-${key}.onnx`, {
    executionProviders: ["wasm"],
  });
  sessionCache.set(key, session);
  return session;
}

function tokenize(text: string): string[] {
  return text.normalize("NFC").toLowerCase().match(TOKEN_RE) ?? [];
}

export function NepaliSentimentDemo() {
  const [text, setText] = useState<string>(nepaliDemoExamples[0].text);
  const [modelKey, setModelKey] = useState<ModelKey>("lstm");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ label: string; probs: number[] } | null>(null);
  const [modelStatus, setModelStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;
    setModelStatus("loading");
    void Promise.all([getVocab(), getSession(modelKey)]).then(
      () => {
        if (active) setModelStatus("ready");
      },
      () => {
        if (active) setModelStatus("error");
      },
    );
    return () => {
      active = false;
    };
  }, [modelKey]);

  const datasetLabel = nepaliDemoExamples.find((e) => e.text === text)?.label;

  async function analyse() {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setError(null);
    try {
      const [vocab, session, ort] = await Promise.all([
        getVocab(),
        getSession(modelKey),
        loadOrt(),
      ]);
      const ids = tokenize(trimmed)
        .slice(0, MAX_LENGTH)
        .map((t) => vocab[t] ?? 1);
      const inputIds = ids.length > 0 ? ids : [1];
      const tensor = new ort.Tensor("int64", BigInt64Array.from(inputIds.map((id) => BigInt(id))), [
        1,
        inputIds.length,
      ]);
      const output = await session.run({ ids: tensor });
      const logits = output["logits"]?.data as Float32Array | undefined;
      if (!logits) throw new Error("The model returned no output.");
      const probs = softmax(logits);
      const best = probs.indexOf(Math.max(...probs));
      setResult({ label: nepaliDemoLabels[best] ?? "Neutral", probs });
    } catch (e) {
      setError(e instanceof Error ? e.message : "The model could not run. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DemoFrame
      title="Try the Nepali sentiment model"
      intro={
        <>
          Type a Nepali sentence and pick a model. The trained recurrent model runs in your browser
          with the same vocabulary and preprocessing as the notebook. XLM-RoBERTa is not included
          because its checkpoint is too large for the browser.
        </>
      }
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a model">
        {nepaliDemoModels.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setModelKey(m.key)}
            aria-pressed={modelKey === m.key}
            className={cn(
              "rounded-sm border px-3 py-2 text-left font-mono text-xs",
              modelKey === m.key
                ? "border-foreground bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
            )}
          >
            {m.label}
            <span className="ml-2 opacity-70">{m.accuracy}% test</span>
          </button>
        ))}
      </div>

      <label htmlFor="nepali-demo-text" className="mt-5 block text-sm font-medium">
        Nepali text
      </label>
      <textarea
        id="nepali-demo-text"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setResult(null);
        }}
        rows={3}
        dir="auto"
        lang="ne"
        maxLength={1000}
        className="mt-2 w-full rounded-sm border border-input bg-background p-3 text-base leading-relaxed text-foreground outline-none focus:border-foreground"
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void analyse()}
          disabled={busy}
          className={buttonClass}
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Sparkles className="size-4" aria-hidden />
          )}
          {busy ? "Running model..." : "Analyse sentiment"}
        </button>
        <button
          type="button"
          onClick={() => {
            const next = nepaliDemoExamples[Math.floor(Math.random() * nepaliDemoExamples.length)];
            if (!next) return;
            setText(next.text);
            setResult(null);
            setError(null);
          }}
          disabled={busy}
          className={ghostButtonClass}
        >
          Use a test example
        </button>
        {modelStatus === "loading" ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" aria-hidden />
            Loading model...
          </span>
        ) : null}
        {datasetLabel ? (
          <span className="text-xs text-muted-foreground">
            Dataset label for this example:{" "}
            <strong className="text-foreground">{datasetLabel}</strong>
          </span>
        ) : null}
      </div>

      <DemoError message={error} />

      {result ? (
        <div className="mt-6 grid gap-6 border-t border-border pt-6 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
          <div>
            <p className="eyebrow text-muted-foreground">Prediction</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-brand">{result.label}</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              Model: {nepaliDemoModels.find((m) => m.key === modelKey)?.label}
            </p>
          </div>
          <div className="space-y-3">
            {nepaliDemoLabels.map((label, i) => (
              <Bar key={label} label={label} value={result.probs[i] ?? 0} />
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-6 border-t border-border pt-4">
        <p className="eyebrow text-muted-foreground">Test examples</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {nepaliDemoExamples.slice(0, 6).map((ex) => (
            <button
              key={ex.text}
              type="button"
              onClick={() => {
                setText(ex.text);
                setResult(null);
                setError(null);
              }}
              className="max-w-full truncate rounded-sm border border-border px-3 py-1.5 text-left text-xs text-muted-foreground hover:border-foreground hover:text-foreground"
              lang="ne"
            >
              {ex.text}
            </button>
          ))}
        </div>
      </div>
    </DemoFrame>
  );
}
