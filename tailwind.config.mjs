/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        'swiss-black': '#000000',
        'swiss-white': '#FFFFFF',
      },
      fontFamily: {
        // TODO(fonts): Helvetica Neue is not imported yet (see global.css), so
        // these currently fall back to Helvetica / Arial where it isn't installed.
        // Helvetica Neue is the only typeface in use. Every Tailwind family
        // (including the default sans and mono) resolves to it.
        sans:            ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        mono:            ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        'syne':          ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        'ibm-plex-sans': ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        'ibm-plex-mono': ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        // LEGACY: previous brand fonts, kept but unused.
        'legacy-syne':      ['"Syne"', 'system-ui', 'sans-serif'],
        'legacy-plex-sans': ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        'legacy-plex-mono': ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
