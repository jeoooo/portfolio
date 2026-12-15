import { defineConfig } from 'astro/config';
import svelte from "@astrojs/svelte";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  integrations: [svelte()],
  vite: { plugins: [tailwindcss()] },
  site: 'https://jeoooo.github.io',
  // SITE_BASE lets a staging copy live at another path (e.g. portfolio-staging); production stays 'portfolio'.
  base: process.env.SITE_BASE || 'portfolio',
  output: 'static',
});