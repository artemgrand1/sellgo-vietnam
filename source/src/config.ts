// Контакты и настройки сайта. Меняйте значения здесь.
export const CONFIG = {
  phoneDisplay: "+84 399 524 870",
  phoneE164: "84399524870",
  get zaloUrl() {
    return `https://zalo.me/${this.phoneE164}`;
  },
  whatsappUrl(text: string) {
    return `https://wa.me/${this.phoneE164}?text=${encodeURIComponent(text)}`;
  },
  // Первый визит показываем на русском (по ТЗ). true — английский для браузеров не на русском/украинском/белорусском/казахском.
  autoDetectLanguage: false,
  // Ссылки на юридические страницы. Пока null — ссылки в подвале не показываются.
  legal: {
    privacy: null as string | null,
    terms: null as string | null,
  },
  // История основателя подтверждена владельцем 29.11.2026. false — показать нейтральный текст (i18n.ts → story.neutral).
  storyApproved: true,
  // Фото для блока истории (путь от папки public). Пока null — блок без фото.
  storyPhoto: null as string | null,
};
