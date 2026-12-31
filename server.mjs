import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import generate from "./api/generate.ts";

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

export const server = createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0];
    if (path === "/api/generate") {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 100000) return res.writeHead(413).end();
        chunks.push(chunk);
      }
      delete req.headers["x-vercel-forwarded-for"];
      req.body = Buffer.concat(chunks).toString();
      return await generate(req, res);
    }
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    const file = path === "/" ? "/index.html" : path;
    const mime = types[extname(file)];
    if (!mime || !/^\/(assets\/)?[a-zA-Z0-9_.-]+$/.test(file))
      return res.writeHead(404).end();
    const data = await readFile(new URL("./dist" + file, import.meta.url));
    res.writeHead(200, { "Content-Type": mime, "X-Content-Type-Options": "nosniff" });
    res.end(data);
  } catch (error) {
    res.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
});

if (import.meta.main) server.listen(Number(process.env.PORT || 10000), "0.0.0.0");
