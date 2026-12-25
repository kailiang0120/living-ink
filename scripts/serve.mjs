// Serves the sample display on this computer only. Run: node scripts/serve.mjs
// With FOLDER=dist it serves a site made by site.mjs, the way its host does: /icons for icons.html, and 404.html for what is not there.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const site = process.env.FOLDER, root = site ? resolve(site) : resolve(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT) || 4870;
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".vtt": "text/vtt" };

createServer(async (request, response) => {
  try {
    const { pathname, search } = new URL(request.url, "http://localhost");
    if (pathname === "/" && !site) return response.writeHead(302, { Location: "/examples/index.html" }).end();
    if (site && pathname.endsWith(".html")) return response.writeHead(308, { Location: pathname.replace(/(?:index)?\.html$/, "") + search }).end();
    const wanted = resolve(root, "." + decodeURIComponent(pathname));
    const file = site && !extname(wanted) ? (pathname.endsWith("/") ? resolve(wanted, "index.html") : `${wanted}.html`) : wanted;
    let status = 200, type = types[extname(file)];
    if (!site && (!file.startsWith(root + sep) || !type)) throw new Error("Not served");
    let body = file.startsWith(root + sep) && type ? await readFile(file).catch((error) => { if (!site) throw error; }) : undefined;
    // The host's own answer for a file that is not there: 404.html, or without one the first page, as if all were well
    if (!body) [body, status] = await readFile(resolve(root, "404.html")).then((page) => [page, 404], async () => [await readFile(resolve(root, "index.html")), 200]), type = types[".html"];
    const head = { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store", "Accept-Ranges": "bytes" };
    // Sound and video are asked for a piece at a time, and Safari plays nothing without it
    const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "") ?? [];
    if (from || to) {
      const start = from ? Number(from) : Math.max(0, body.length - Number(to)), end = from && to ? Math.min(Number(to), body.length - 1) : body.length - 1;
      if (start > end) return response.writeHead(416, { "Content-Range": `bytes */${body.length}` }).end();
      return response.writeHead(206, { ...head, "Content-Range": `bytes ${start}-${end}/${body.length}`, "Content-Length": end - start + 1 }).end(body.subarray(start, end + 1));
    }
    response.writeHead(status, { ...head, "Content-Length": body.length }).end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `Port ${port} is in use. The sample display may be running already: http://localhost:${port}\nOr set PORT to another number.` : error.message);
  process.exit(1);
}).listen(port, "127.0.0.1", () => console.log(`${site ? "The site" : "Sample display"}: http://localhost:${port}  (Ctrl+C stops it)`));
