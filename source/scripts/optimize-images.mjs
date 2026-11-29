// Генерирует оптимизированные WebP-копии из исходных PNG проекта.
// Исходники не меняются. Запуск: npm run images (нужен пакет sharp).
// Берёт PNG из ../01 — Design References и ../02 — 3D Assets и сопоставляет их с ASCII-именами.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.argv[2] || "..");
const OUT = path.resolve("public/img");
const MAP = {
  "Hero/Открытый чемодан с аккуратно уложенными вещами-1": ["hero-suitcase", [360, 720]],
  "Hero/Переезд_ коробки, уют и зелень-2": ["hero-boxes", [360, 720]],
  "Hero/Уютная современная гостиная с техникой и декором-3": ["hero-living-room", [480, 960]],
  "Hero/Современный синий скутер с золотыми акцентами-4": ["hero-scooter", [320, 640]],
  "How It Works/Смартфон с интерьерными фотокарточками-1": ["step-01-photo", [360, 720]],
  "How It Works/Золотая оценка с калькулятором и чек‑листом-2": ["step-02-valuation", [360, 720]],
  "How It Works/Ноутбук с витриной товаров и ретро-будильником-3": ["step-03-listing", [360, 720]],
  "How It Works/Вьетнамские деньги, золото и синяя галочка-4": ["step-04-payment", [360, 720]],
  "Categories/Винтажный синий скутер на прозрачном фоне-1": ["category-scooter", [320, 640]],
  "Categories/Современный синий диван с декором-2": ["category-furniture", [320, 640]],
  "Categories/Холодильник, стиральная машина и корзина с бельём-3": ["category-appliances", [320, 640]],
  "Categories/Серебристый ноутбук и синие наушники-4": ["category-electronics", [320, 640]],
  "Categories/Горный велосипед и сёрфборд-5": ["category-sport", [320, 640]],
  "Categories/Набор игрушек с голубой коляской и мишкой-6": ["category-kids", [320, 640]],
  "Categories/Уютный интерьерный натюрморт с лампой и растениями": ["category-home", [320, 640]],
  "Categories/Уютный натюрморт для переезда": ["category-other", [320, 640]],
  "Backgrounds/Закат над Драконьим мостом Дананга-1": ["background-danang-bridge", [640, 820, 1280, 1774]],
  "Backgrounds/Панорама пляжа и гор Дананга-2": ["background-danang-coast", [640, 1024, 1774]],
  "Finance/Глянцевый современный калькулятор на прозрачном фоне-1": ["finance-calculator", [280, 560]],
  "Finance/Стопка долларов и золотые монеты-2": ["finance-money", [280, 560]],
  "Finance/Синий чемодан с шляпой и очками-3": ["final-suitcase", [320, 640]],
};

const nfc = (s) => s.normalize("NFC");
function findFile(rel) {
  const [dir, name] = rel.split("/");
  const base = path.join(ROOT, "02 — 3D Assets", dir);
  const hit = fs.readdirSync(base).find((f) => nfc(f) === nfc(name + ".png"));
  if (!hit) throw new Error("Не найден файл: " + rel);
  return path.join(base, hit);
}

// Убираем почти невидимый «шум» в альфа-канале (≤8 → 0), а почти непрозрачные пиксели (≥248) делаем полностью непрозрачными.
async function cleanAlpha(file) {
  const img = sharp(file);
  const meta = await img.metadata();
  if (!meta.hasAlpha) return { buf: await img.toBuffer(), alpha: false, meta };
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] <= 8) data[i] = 0;
    else if (data[i] >= 248) data[i] = 255;
  }
  const buf = await sharp(data, { raw: info }).png().toBuffer();
  return { buf, alpha: true, meta };
}

fs.mkdirSync(OUT, { recursive: true });
const manifest = {};
for (const [rel, [name, widths]] of Object.entries(MAP)) {
  const { buf, alpha, meta } = await cleanAlpha(findFile(rel));
  // Обрезаем пустые прозрачные поля, чтобы предмет занимал кадр
  const trimmed = alpha ? await sharp(buf).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true }) : { data: buf, info: meta };
  const w0 = trimmed.info.width, h0 = trimmed.info.height;
  manifest[name] = { w: w0, h: h0, alpha, widths: [] };
  for (const w of widths) {
    const tw = Math.min(w, w0);
    await sharp(trimmed.data).resize(tw).webp({ quality: alpha ? 82 : 78, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, `${name}-${tw}.webp`));
    manifest[name].widths.push(tw);
  }
}
fs.writeFileSync("src/images.json", JSON.stringify(manifest, null, 2));
console.log("Готово:", Object.keys(manifest).length, "изображений");
