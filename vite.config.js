// Configurazione di Vite (lo strumento che avvia e costruisce l'app)
// + plugin PWA: rende l'app installabile sul telefono come un'app vera.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "The Lighthouse",
        short_name: "Lighthouse",
        description: "Scopri e recensisci i migliori tatuatori.",
        lang: "it",
        start_url: "/",
        display: "standalone",
        background_color: "#f5f3ee",
        theme_color: "#161514",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
