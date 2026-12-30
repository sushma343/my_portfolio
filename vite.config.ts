import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  resolve: {
    // Use ONNX Runtime's external-WASM entry. The default entry bundles a second
    // 14.8 MB WASM file that the site never loads because wasmPaths points to /ort/.
    conditions: ["onnxruntime-web-use-extern-wasm"],
  },
  plugins: [
    tanstackStart({ server: { entry: "server" } }),
    viteReact(),
    tailwindcss(),
    tsconfigPaths(),
    nitro(),
  ],
});
