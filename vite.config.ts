import { defineConfig, loadEnv } from "vite";
import tailwind from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import generate from "./api/generate.ts";
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
    plugins: [
      react(),
      tailwind(),
      {
        name: "local-api",
        configureServer(server) {
          server.middlewares.use("/api/generate", async (req, res) => {
            let body = "";
            for await (const chunk of req) {
              body += chunk;
              if (body.length > 65000) {
                res.writeHead(413).end();
                return;
              }
            }
            await generate(Object.assign(req, { body }), res);
          });
        },
      },
    ],
  };
});
