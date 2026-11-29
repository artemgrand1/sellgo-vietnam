import { useCallback, useEffect, useState } from "react";
import { CONFIG } from "./config";
import { DICT, type Lang } from "./i18n";

const KEY = "sellgo_lang";

function storedLang(): Lang {
  if (typeof window === "undefined") return "ru";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "ru" || q === "en" || q === "vi") return q;
  } catch { /* ignore */ }
  try {
    const s = localStorage.getItem(KEY);
    if (s === "ru" || s === "en" || s === "vi") return s;
  } catch { /* ignore */ }
  if (CONFIG.autoDetectLanguage) {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    if (langs.some((l) => /^(ru|uk|be|kk)\b/i.test(l))) return "ru";
    if (langs.some((l) => /^vi\b/i.test(l))) return "vi";
    return "en";
  }
  return "ru";
}

export function useLang() {
  // Начинаем с RU (как в заранее отрисованном HTML), затем применяем сохранённый выбор
  const [lang, setLangState] = useState<Lang>("ru");
  useEffect(() => {
    const l = storedLang();
    if (l !== "ru") setLangState(l);
  }, []);
  const t = DICT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.meta.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", t.meta.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", t.meta.description);
    document.querySelector('meta[property="og:locale"]')?.setAttribute("content", lang === "ru" ? "ru_RU" : lang === "vi" ? "vi_VN" : "en_US");
  }, [lang, t]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  }, []);

  return { lang, t, setLang };
}
