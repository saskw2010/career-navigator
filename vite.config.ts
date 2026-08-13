import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  // Career Navigator: Vue 3 static experience with a deliberate RTL-first product shell.
  plugins: [vue()],
  root: "client",
  server: {
    allowedHosts: [".manus.computer"],
  },
  build: {
    outDir: "../dist/public",
    emptyOutDir: true,
  },
});
