// Калькулятор комиссии: точная целочисленная арифметика на BigInt.
export type Rate = 5 | 10 | 15; // на сайте сейчас фиксированно 10%
export const MAX_PRICE = 1_000_000_000_000n; // 1 трлн VND — верхняя граница ввода

export type ParseResult =
  | { ok: true; value: bigint }
  | { ok: false; error: "empty" | "negative" | "fraction" | "nan" | "tooBig" };

const SPACES = /[\s    ']/g;

export function parsePrice(raw: string): ParseResult {
  let s = raw.trim().replace(/(₫|vnd|vnđ|đ|донгов|донга|донг)$/i, "").trim();
  if (s === "") return { ok: false, error: "empty" };
  if (/^[-−–]/.test(s)) return { ok: false, error: "negative" };
  s = s.replace(SPACES, "");
  // Разделители тысяч точкой или запятой допустимы только группами по 3 цифры: 4.000.000 или 4,000,000
  if (/^\d{1,3}(\.\d{3})+$/.test(s) || /^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
  if (/^\d+[.,]\d*$/.test(s)) return { ok: false, error: "fraction" };
  if (!/^\d+$/.test(s)) return { ok: false, error: "nan" };
  const v = BigInt(s);
  if (v > MAX_PRICE) return { ok: false, error: "tooBig" };
  return { ok: true, value: v };
}

/** Комиссия = цена × ставка, округление до целого VND (половина — вверх). Клиент получает цену минус комиссию. */
export function compute(price: bigint, rate: Rate) {
  const fee = (price * BigInt(rate) * 2n + 100n) / 200n;
  return { price, fee, payout: price - fee };
}

export function formatVnd(v: bigint, locale: "ru" | "en" | "vi") {
  return formatPlain(v, locale) + " ₫";
}
export function formatPlain(v: bigint, locale: "ru" | "en" | "vi") {
  const tag = locale === "ru" ? "ru-RU" : locale === "vi" ? "vi-VN" : "en-US";
  return new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(v);
}
