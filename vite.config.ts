import deployment from "./vercel.json" with { type: "json" }
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  preview: { headers: Object.fromEntries(deployment.headers[0]!.headers.map(({ key, value }) => [key, value])) },
  server: {
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
})
