import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "decks/waite-smith-1909/*.webp"],
      manifest: {
        name: "Star Tarot",
        short_name: "Star Tarot",
        description:
          "Local-first personal Tarot reflection lab — frame around the card, Echo memory, and bilingual study.",
        theme_color: "#f6f2ea",
        background_color: "#f6f2ea",
        display: "standalone",
        orientation: "portrait",
        icons: [
          {
            src: "favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,woff2,webp}"],
        // Only the starter deck is installed with the app. Others come when they are used.
        globIgnores: ["decks/!(waite-smith-1909)/**"],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/decks/"),
            handler: "CacheFirst",
            options: { cacheName: "decks", cacheableResponse: { statuses: [200] } },
          },
        ],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
});
