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
      includeAssets: ["favicon-32.png", "favicon-64.png", "apple-touch-icon.png"],
      manifest: {
        name: "The Lighthouse",
        short_name: "Lighthouse",
        description: "Discover, rate and choose the best tattoo artists.",
        lang: "en",
        start_url: "/",
        display: "standalone",
        background_color: "#eceae3",
        theme_color: "#161514",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
