import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/un-budget-pro/",
  plugins: [react()],
  server: { host: true, port: 5174 },
  build: { sourcemap: false },
});
