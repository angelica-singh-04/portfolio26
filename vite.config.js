import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vite setup: React + Tailwind. You never need to edit this file.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
