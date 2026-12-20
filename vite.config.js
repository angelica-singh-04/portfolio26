import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Lets `npm run dev` email doodles too. On the real site, Vercel runs api/doodle.js.
const doodleApi = {
  name: "doodle-api",
  configureServer(server) {
    process.env.RESEND_API_KEY ||= loadEnv(server.config.mode, server.config.root, "RESEND_").RESEND_API_KEY ?? "";
    server.middlewares.use("/api/doodle", async (request, response, next) => {
      if (request.method !== "POST") return next();
      try {
        const chunks = [];
        for await (const chunk of request) chunks.push(chunk);
        const { POST } = await server.ssrLoadModule("/api/doodle.js");
        const { host, origin = "" } = request.headers;
        const answer = await POST(new Request(`http://${host}/api/doodle`, {
          method: "POST",
          headers: { host, origin },
          body: Buffer.concat(chunks),
        }));
        response.statusCode = answer.status;
        response.setHeader("Content-Type", "application/json");
        response.end(await answer.text());
      } catch (error) {
        next(error);
      }
    });
  },
};

// Vite setup: React + Tailwind. You never need to edit this file.
export default defineConfig({
  plugins: [react(), tailwindcss(), doodleApi],
});
