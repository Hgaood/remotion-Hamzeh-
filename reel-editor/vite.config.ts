import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Transformers.js ships its own WASM/WebGPU loaders; let Vite leave it alone.
    exclude: ["@huggingface/transformers"],
  },
});
