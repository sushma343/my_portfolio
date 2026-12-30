/** Loads onnxruntime-web only in the browser, with local WASM files. */
let ortPromise: Promise<typeof import("onnxruntime-web")> | null = null;

export function loadOrt() {
  if (!ortPromise) {
    ortPromise = import("onnxruntime-web").then((ort) => {
      ort.env.wasm.wasmPaths = "/ort/";
      ort.env.wasm.numThreads = 1;
      return ort;
    });
  }
  return ortPromise;
}

export function softmax(values: number[] | Float32Array): number[] {
  const arr = Array.from(values);
  const max = Math.max(...arr);
  const exp = arr.map((v) => Math.exp(v - max));
  const sum = exp.reduce((a, b) => a + b, 0) || 1;
  return exp.map((v) => v / sum);
}
