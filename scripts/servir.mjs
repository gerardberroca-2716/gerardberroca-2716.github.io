// Servidor estático mínimo para out/ (sin dependencias). Uso: node scripts/servir.mjs [puerto]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const puerto = Number(process.argv[2] || process.env.PORT || 3100);
const raiz = path.join(process.cwd(), "out");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
};

http
  .createServer((req, res) => {
    let ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let archivo = path.join(raiz, ruta);
    if (archivo !== raiz && !archivo.startsWith(raiz + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    if (fs.existsSync(archivo) && fs.statSync(archivo).isDirectory()) archivo = path.join(archivo, "index.html");
    if (!fs.existsSync(archivo)) {
      const alt = path.join(raiz, ruta + ".html");
      if (fs.existsSync(alt)) archivo = alt;
      else {
        res.writeHead(404, { "content-type": "text/html; charset=utf-8" }).end("<h1>404</h1>");
        return;
      }
    }
    const ext = path.extname(archivo).toLowerCase();
    const cabeceras = { "content-type": MIME[ext] || "application/octet-stream" };
    if (ruta.startsWith("/_next/static/")) cabeceras["cache-control"] = "public, max-age=31536000, immutable";
    if (ext === ".html") cabeceras["cache-control"] = "no-cache";
    if (ruta.startsWith("/datos/") || ruta.startsWith("/geo/") || ruta.startsWith("/iconos/")) {
      cabeceras["cache-control"] = "public, max-age=3600";
    }
    const comprimible = [".html", ".js", ".css", ".json", ".webmanifest", ".svg", ".txt", ".xml"].includes(ext);
    if (comprimible && String(req.headers["accept-encoding"] || "").includes("gzip")) {
      cabeceras["content-encoding"] = "gzip";
      cabeceras["vary"] = "Accept-Encoding";
      res.writeHead(200, cabeceras);
      fs.createReadStream(archivo).pipe(zlib.createGzip({ level: 6 })).pipe(res);
      return;
    }
    res.writeHead(200, cabeceras);
    fs.createReadStream(archivo).pipe(res);
  })
  .listen(puerto, "127.0.0.1", () => {
    console.log(`sirviendo out/ en http://127.0.0.1:${puerto}`);
  });
