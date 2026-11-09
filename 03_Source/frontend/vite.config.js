import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
        bypass: (req) => {
          if (req.url && req.url.startsWith("/api/sample-image/")) {
            return req.url;
          }
        },
      },
      "/ipfs": "http://127.0.0.1:8000",
    },
  },
});
