// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,                     // ⚠️ आपका dev server यही port चला रहा है
    proxy: {
      "^/Account/.*": {
        target: "https://localhost:7025",
        changeOrigin: true,
        secure: false,              // dev self-signed cert
      },
    },
  },
});
