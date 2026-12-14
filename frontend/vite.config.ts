import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    port: 5173,
    // o SvelteKit só serve ficheiros do frontend, e o catálogo está em shared/
    fs: { allow: ["../shared"] },
  },
});
