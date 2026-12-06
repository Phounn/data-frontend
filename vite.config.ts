import path from "node:path"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Dev proxy target. Set VITE_PROXY_TARGET (e.g. in .env.local) to use a remote API.
const API = process.env.VITE_PROXY_TARGET ?? "http://localhost:8787"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  server: {
    proxy: {
      "/api": {
        target: API,
        changeOrigin: true,
      },
    },
  },
})
