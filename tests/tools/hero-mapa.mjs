// Captura el mapa (sin panel) y lo guarda como public/img/hero-mapa.webp
import fs from "node:fs";
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await p.goto("http://127.0.0.1:3100/mapa/?cat=scoop", { waitUntil: "load", timeout: 60000 });
await p.waitForTimeout(4500);
// ocultar panel para capturar solo el lienzo
await p.evaluate(() => { const a = document.querySelector(".panel"); if (a) a.style.display = "none"; const c = document.querySelector(".mapa-lienzo"); if (c) c.style.width = "100%"; });
await p.mouse.move(720, 380); await p.mouse.wheel(0, -260); await p.waitForTimeout(1500);
const shot = await p.screenshot({ clip: { x: 0, y: 56, width: 1440, height: 700 } });
const b64 = shot.toString("base64");
const webp = await p.evaluate(async (data) => {
  const img = new Image(); img.src = "data:image/png;base64," + data; await img.decode();
  const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height;
  cv.getContext("2d").drawImage(img, 0, 0);
  return cv.toDataURL("image/webp", 0.8).split(",")[1];
}, b64);
fs.mkdirSync("public/img", { recursive: true });
fs.writeFileSync("public/img/hero-mapa.webp", Buffer.from(webp, "base64"));
console.log("hero-mapa.webp", fs.statSync("public/img/hero-mapa.webp").size, "bytes");
await b.close();
