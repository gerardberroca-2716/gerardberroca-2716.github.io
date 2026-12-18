import { chromium } from "@playwright/test";
const b = await chromium.launch();
const out = {};
async function shot(url, path, vp, prep) {
  const ctx = await b.newContext({ viewport: vp });
  const p = await ctx.newPage();
  const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 160)));
  p.on("pageerror", (e) => errs.push("pageerror: " + String(e).slice(0, 160)));
  await p.goto(url, { waitUntil: "load", timeout: 60000 });
  await p.waitForTimeout(3500);
  if (prep) await prep(p);
  await p.screenshot({ path });
  out[path] = { errs: errs.slice(0, 4), h1font: await p.evaluate(() => document.querySelector("h1") ? getComputedStyle(document.querySelector("h1")).fontFamily.slice(0, 40) : null) };
  await ctx.close();
}
await shot("http://127.0.0.1:3100/", "evidencia/ola3-home.png", { width: 1280, height: 900 });
await shot("http://127.0.0.1:3100/mapa/", "evidencia/ola3-mapa2.png", { width: 1280, height: 800 });
await shot("http://127.0.0.1:3100/mapa/?cat=flamingo", "evidencia/ola3-mapa-cat.png", { width: 1280, height: 800 });
await shot("http://127.0.0.1:3100/mapa/", "evidencia/ola3-mapa-movil.png", { width: 375, height: 812 });
console.log(JSON.stringify(out, null, 1));
await b.close();
