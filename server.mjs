import {createServer} from "node:http";
import {readFile, readdir} from "node:fs/promises";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp"
};
const publicDirectory = new URL("./public/", import.meta.url);
const assets = new Map();
for (const file of await readdir(publicDirectory)) {
  const type = mime[file.slice(file.lastIndexOf("."))];
  if (!type) continue;
  assets.set("/" + file, {type, body: await readFile(new URL(file, publicDirectory))});
}

export const server = createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, {Allow:"GET, HEAD"}).end();
    return;
  }
  const path = request.url.split("?", 1)[0];
  const file = assets.get(path === "/" ? "/index.html" : path);
  if (!file) {
    response.writeHead(404, {"Content-Type":"text/plain; charset=utf-8"}).end("Not found");
    return;
  }
  response.writeHead(200, {
    "Content-Type": file.type,
    "Content-Length": file.body.byteLength,
    "Cache-Control": "public, max-age=0, must-revalidate"
  });
  response.end(request.method === "HEAD" ? undefined : file.body);
});

const port = Number(process.env.PORT ?? "5000");
server.listen(port, "0.0.0.0", () => console.log("Campus Bell listening on " + server.address().port));
