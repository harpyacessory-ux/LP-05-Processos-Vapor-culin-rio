// Derivados para o site: só redimensionamento, recorte e compressão. Os originais ficam em src-assets/.
// Uso (da raiz do projeto): node tools/prepare-images.mjs <caminho de um package.json que tenha @napi-rs/canvas>
import fs from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(process.argv[2] ?? import.meta.url);
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const src = (f) => loadImage(`src-assets/${f}`);
await fs.mkdir("public/images", { recursive: true });
await fs.mkdir("public/brand", { recursive: true });

async function webp(img, name, width) {
  const height = Math.round((width * img.height) / img.width);
  const c = createCanvas(width, height);
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(img, 0, 0, width, height);
  await fs.writeFile(`public/images/${name}-${width}.webp`, await c.encode("webp", 88));
  console.log(`${name}-${width}.webp ${width}x${height}`);
}
for (const p of ["vapor-elementos", "vapor-sinterizado", "vapor-plissado"]) {
  const img = await src(`${p}.png`);
  for (const w of [480, 800]) await webp(img, p, w);
}
// Recortes justos (só as margens transparentes) para as miniaturas dos cards.
for (const [p, [x0, y0, x1, y1]] of Object.entries({
  "vapor-sinterizado": [303, 26, 496, 573],
  "vapor-plissado": [222, 26, 577, 573],
})) {
  const img = await src(`${p}.png`);
  const w = x1 - x0, h = y1 - y0;
  const c = createCanvas(w, h);
  c.getContext("2d").drawImage(img, x0, y0, w, h, 0, 0, w, h);
  await fs.writeFile(`public/images/${p}-recorte.webp`, await c.encode("webp", 88));
  console.log(`${p}-recorte.webp ${w}x${h}`);
}
await fs.copyFile("src-assets/logo-profiltro.png", "public/brand/logo-profiltro.png");
await fs.copyFile("src-assets/parker.png", "public/brand/parker.png");

// Favicon: recorte do símbolo (grade de pontos) do logo original, sem redesenho.
const logo = await src("logo-profiltro.png");
const fav = createCanvas(64, 64);
const f = fav.getContext("2d");
f.fillStyle = "#ffffff";
f.fillRect(0, 0, 64, 64);
f.drawImage(logo, 0, 8, 106, 134, 6, 0, 52, 64);
await fs.writeFile("public/favicon.png", await fav.encode("png"));

// Social cover 1200x630: logo original + headline + foto dos elementos.
const c = createCanvas(1200, 630);
const x = c.getContext("2d");
const g = x.createLinearGradient(0, 0, 1200, 630);
g.addColorStop(0, "#f7f8fc");
g.addColorStop(1, "#e3e7f6");
x.fillStyle = g;
x.fillRect(0, 0, 1200, 630);
x.fillStyle = "#ffffff";
x.beginPath();
x.roundRect(64, 64, 420, 134, 14);
x.fill();
x.drawImage(logo, 88, 80, 372, 105);
const el = await src("vapor-elementos.png");
x.drawImage(el, 640, 120, 560, 420);
x.fillStyle = "#20294e";
x.font = "600 56px sans-serif";
["Filtro de vapor", "culinário em aço", "inox 316L."].forEach((t, i) => x.fillText(t, 64, 310 + i * 68));
x.fillStyle = "#3f51a3";
x.font = "700 22px sans-serif";
x.fillText("ELEMENTOS SINTERIZADOS E PLISSADOS · 1 µm GRAU CULINÁRIO", 64, 560);
await fs.writeFile("public/social-cover.png", await c.encode("png"));
console.log("ok");

// Topo no padrão da LP 01: ambiente industrial (mesmo arquivo da LP 01 da PROFILTRO) e produto recortado.
{
  const amb = await src("hero-ambiente.jpg");
  for (const w of [960, 1600]) await webp(amb, "hero-ambiente", w);
  const prod = await src("vapor-elementos.png");
  const t = createCanvas(prod.width, prod.height);
  const tx = t.getContext("2d");
  tx.drawImage(prod, 0, 0);
  const d = tx.getImageData(0, 0, prod.width, prod.height).data;
  let x0 = prod.width, y0 = prod.height, x1 = 0, y1 = 0;
  for (let y = 0; y < prod.height; y++)
    for (let x = 0; x < prod.width; x++)
      if (d[(y * prod.width + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const c = createCanvas(w, h);
  c.getContext("2d").drawImage(prod, x0, y0, w, h, 0, 0, w, h);
  await fs.writeFile("public/images/hero-produto.webp", await c.encode("webp", 90));
  console.log(`hero-produto.webp ${w}x${h}`);
}
