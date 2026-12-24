// Serves the sample display on this computer only. Run: node scripts/serve.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT) || 4870;
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".vtt": "text/vtt" };

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://localhost");
    if (pathname === "/") return response.writeHead(302, { Location: "/examples/index.html" }).end();
    const file = resolve(root, "." + decodeURIComponent(pathname));
    const type = types[extname(file)];
    if (!file.startsWith(root + sep) || !type) throw new Error("Not served");
    const body = await readFile(file);
    const head = { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store", "Accept-Ranges": "bytes" };
    // Sound and video are asked for a piece at a time, and Safari plays nothing without it
    const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "") ?? [];
    if (from || to) {
      const start = from ? Number(from) : Math.max(0, body.length - Number(to)), end = from && to ? Math.min(Number(to), body.length - 1) : body.length - 1;
      if (start > end) return response.writeHead(416, { "Content-Range": `bytes */${body.length}` }).end();
      return response.writeHead(206, { ...head, "Content-Range": `bytes ${start}-${end}/${body.length}`, "Content-Length": end - start + 1 }).end(body.subarray(start, end + 1));
    }
    response.writeHead(200, { ...head, "Content-Length": body.length }).end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `Port ${port} is in use. The sample display may be running already: http://localhost:${port}\nOr set PORT to another number.` : error.message);
  process.exit(1);
}).listen(port, "127.0.0.1", () => console.log(`Sample display: http://localhost:${port}  (Ctrl+C stops it)`));
