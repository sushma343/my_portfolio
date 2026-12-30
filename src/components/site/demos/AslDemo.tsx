import { useEffect, useRef, useState } from "react";
import { Camera, ImageUp, Loader2, RotateCcw } from "lucide-react";
import type { InferenceSession } from "onnxruntime-web";
import { loadOrt, softmax } from "@/lib/onnx-client";
import { Bar, buttonClass, DemoError, DemoFrame, ghostButtonClass } from "./DemoFrame";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const SIZE = 128;
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];
const SAMPLES = [
  { letter: "A", src: "/demo/asl/a.jpeg" },
  { letter: "B", src: "/demo/asl/b.jpeg" },
  { letter: "C", src: "/demo/asl/c.jpeg" },
  { letter: "L", src: "/demo/asl/l.jpeg" },
  { letter: "M", src: "/demo/asl/m.jpeg" },
  { letter: "Y", src: "/demo/asl/y.jpeg" },
];

let sessionPromise: Promise<InferenceSession> | null = null;
async function getSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = await loadOrt();
      return ort.InferenceSession.create("/models/asl-cnn.onnx", {
        executionProviders: ["wasm"],
      });
    })().catch((error: unknown) => {
      sessionPromise = null;
      throw error;
    });
  }
  return sessionPromise;
}

type Result = { letter: string; confidence: number; top: { letter: string; value: number }[] };

export function AslDemo() {
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [modelStatus, setModelStatus] = useState<"loading" | "ready" | "error">("loading");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    void getSession().then(
      () => {
        if (active) setModelStatus("ready");
      },
      () => {
        if (active) setModelStatus("error");
      },
    );
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  function releaseObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  async function classify(source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) {
    setBusy(true);
    setError(null);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      ctx.drawImage(source, 0, 0, SIZE, SIZE);
      const pixels = ctx.getImageData(0, 0, SIZE, SIZE).data;
      const data = new Float32Array(3 * SIZE * SIZE);
      const plane = SIZE * SIZE;
      for (let i = 0; i < plane; i++) {
        for (let c = 0; c < 3; c++) {
          const value = pixels[i * 4 + c] ?? 0;
          data[c * plane + i] = (value / 255 - (MEAN[c] ?? 0)) / (STD[c] ?? 1);
        }
      }
      const ort = await loadOrt();
      const session = await getSession();
      const tensor = new ort.Tensor("float32", data, [1, 3, SIZE, SIZE]);
      const output = await session.run({ image: tensor });
      const logits = output["logits"]?.data as Float32Array | undefined;
      if (!logits) throw new Error("The model returned no output.");
      const probs = softmax(logits);
      const ranked = probs
        .map((value, i) => ({ letter: LETTERS[i] ?? "?", value }))
        .sort((a, b) => b.value - a.value);
      const first = ranked[0];
      if (!first) throw new Error("The model returned no output.");
      setResult({
        letter: first.letter,
        confidence: first.value,
        top: ranked.slice(0, 3),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "The model could not run. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function loadImageAndClassify(url: string) {
    setPreview(url);
    setResult(null);
    setError(null);
    setBusy(true);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      await classify(img);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "Could not read the image.");
    }
  }

  function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    releaseObjectUrl();
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    void loadImageAndClassify(url);
  }

  async function startCamera() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setError("Could not open the camera. Check the browser camera permission.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  function captureFrame() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setPreview(canvas.toDataURL("image/jpeg", 0.9));
    stopCamera();
    void classify(canvas);
  }

  return (
    <DemoFrame
      title="Try the ASL letter classifier"
      intro={
        <>
          Upload a photo of one hand sign, use your webcam, or pick a sample image. The trained
          custom CNN runs in your browser and returns the predicted letter A–Z. The YOLO hand
          detector from the notebook is not part of this demo, so use a clear cropped hand image.
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="relative flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden rounded-sm border border-border bg-background">
            {preview ? (
              <img src={preview} alt="Image to classify" className="size-full object-contain" />
            ) : cameraOn ? null : (
              <p className="px-6 text-center text-sm text-muted-foreground">
                No image yet. Upload a photo, open the webcam, or pick a sample.
              </p>
            )}
            {cameraOn ? (
              <video
                ref={videoRef}
                muted
                playsInline
                className="size-full scale-x-[-1] object-cover"
              />
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className={buttonClass}
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              <ImageUp className="size-4" aria-hidden />
              Upload photo
            </button>
            {cameraOn ? (
              <>
                <button
                  type="button"
                  className={buttonClass}
                  onClick={captureFrame}
                  disabled={busy}
                >
                  <Camera className="size-4" aria-hidden />
                  Capture and classify
                </button>
                <button type="button" className={ghostButtonClass} onClick={stopCamera}>
                  Stop camera
                </button>
              </>
            ) : (
              <button type="button" className={ghostButtonClass} onClick={() => void startCamera()}>
                <Camera className="size-4" aria-hidden />
                Use webcam
              </button>
            )}
          </div>

          <div className="mt-4">
            <p className="eyebrow text-muted-foreground">Sample images from the dataset</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLES.map((s) => (
                <button
                  key={s.letter}
                  type="button"
                  onClick={() => void loadImageAndClassify(s.src)}
                  disabled={busy}
                  aria-label={`Try sample letter ${s.letter}`}
                  className="size-14 overflow-hidden rounded-sm border border-border hover:border-foreground disabled:opacity-60"
                >
                  <img
                    src={s.src}
                    alt={`Letter ${s.letter} hand sign`}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <p className="eyebrow text-muted-foreground">Prediction</p>
          {busy ? (
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              {modelStatus === "loading" ? "Loading model and classifying..." : "Classifying..."}
            </p>
          ) : result ? (
            <div className="mt-3">
              <div className="flex items-end gap-4">
                <span className="text-7xl font-semibold leading-none tracking-tight text-brand">
                  {result.letter}
                </span>
                <span className="pb-2 font-mono text-sm text-muted-foreground">
                  {(result.confidence * 100).toFixed(1)}% confidence
                </span>
              </div>
              <div className="mt-6 space-y-3">
                {result.top.map((t) => (
                  <Bar key={t.letter} label={`Letter ${t.letter}`} value={t.value} />
                ))}
              </div>
              <button
                type="button"
                className={`${ghostButtonClass} mt-6`}
                onClick={() => {
                  releaseObjectUrl();
                  setPreview(null);
                  setResult(null);
                  setError(null);
                }}
              >
                <RotateCcw className="size-4" aria-hidden />
                Clear
              </button>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              {modelStatus === "loading"
                ? "Loading the model in the background..."
                : "The predicted letter and the top three probabilities will appear here."}
            </p>
          )}
          <DemoError message={error} />
        </div>
      </div>
    </DemoFrame>
  );
}
