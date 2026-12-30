/** Loads onnxruntime-web only in the browser, with local WASM files. */
let ortPromise: Promise<typeof import("onnxruntime-web/wasm")> | null = null;

export function loadOrt() {
  if (!ortPromise) {
    // The WASM-only bundle loads the 14.8 MB WASM file. The default bundle loads
    // a 29.5 MB WebGPU/JSEP file that this site does not use.
    ortPromise = import("onnxruntime-web/wasm").then((ort) => {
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
