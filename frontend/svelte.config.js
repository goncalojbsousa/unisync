import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    // a app corre toda no browser: qualquer rota abre o index.html
    adapter: adapter({ fallback: "index.html" }),
  },
};

export default config;
