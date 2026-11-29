// Вставляет заранее отрисованный HTML страницы в dist/index.html: текст виден сразу и без JavaScript.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ssr = await import(pathToFileURL(path.resolve("dist-ssr/entry-server.js")).href);
const file = path.resolve("dist/index.html");
const html = fs.readFileSync(file, "utf8");
const app = ssr.render();
if (!html.includes('<div id="root"></div>')) throw new Error("root not found");
fs.writeFileSync(file, html.replace('<div id="root"></div>', `<div id="root">${app}</div>`));
fs.rmSync("dist-ssr", { recursive: true, force: true });
console.log("Prerendered", Math.round(app.length / 1024), "KB of HTML");
