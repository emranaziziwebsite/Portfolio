// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";

// The site is served from GitHub Pages at
// https://emranaziziwebsite.github.io/Portfolio/
export default defineConfig({
  site: "https://emranaziziwebsite.github.io",
  base: "/Portfolio",
  trailingSlash: "ignore",

  i18n: {
    locales: ["en", "de"],
    defaultLocale: "en",
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    react(),
    icon(),
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: { en: "en", de: "de" },
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    // Three.js (3D hero) is large but loaded lazily after the page is ready.
    build: { chunkSizeWarningLimit: 600 },
  },
});
