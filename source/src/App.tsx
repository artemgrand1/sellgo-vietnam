import { useEffect, useId, useRef, useState } from "react";
import { CONFIG } from "./config";
import { useLang } from "./useLang";
import { LANGS, type Dict, type Lang } from "./i18n";
import { Pic } from "./components/Pic";
import { Arrow, Chat, Check, CloseIcon, Coins, MenuIcon, Pin, Plus, WaIcon, ZaloIcon } from "./components/Icons";
import { Calculator } from "./components/Calculator";
import { useAnimations } from "./anim";

type TP = { t: Dict; lang: Lang };

export default function App() {
  const { lang, t, setLang } = useLang();
  const root = useRef<HTMLDivElement>(null);
  useAnimations(root);

  return (
    <div ref={root}>
      <a className="skip" href="#main">{lang === "ru" ? "Перейти к содержанию" : lang === "vi" ? "Chuyển đến nội dung" : "Skip to content"}</a>
      <Header t={t} lang={lang} setLang={setLang} />
      <main id="main">
        <Hero t={t} lang={lang} />
        <Glance t={t} lang={lang} />
        <How t={t} lang={lang} />
        <What t={t} lang={lang} />
        <Price t={t} lang={lang} />
        <Story t={t} lang={lang} />
        <Faq t={t} lang={lang} />
        <Final t={t} lang={lang} />
      </main>
      <Footer t={t} lang={lang} setLang={setLang} />
      <MobileBar t={t} lang={lang} />
    </div>
  );
}

/* ---------- Общие элементы ---------- */

function Brand({ small = false }: { small?: boolean }) {
  return (
    <span className={"brand" + (small ? " brand--sm" : "")}>
      <span className="brand__word">Sell<span className="brand__amp">&amp;</span>Go</span>
      <span className="brand__sub">
        <svg viewBox="0 0 60 8" aria-hidden="true" focusable="false"><path d="M1 6.5C14 1 34 0.5 59 3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        VIETNAM
      </span>
    </span>
  );
}

function MessengerButtons({ t, className = "", compact = false }: { t: Dict; className?: string; compact?: boolean }) {
  return (
    <div className={"msg-btns " + className}>
      <a className="btn btn--zalo" href={CONFIG.zaloUrl} target="_blank" rel="noopener noreferrer" data-cta="zalo">
        <ZaloIcon className="btn__ico" />
        <span>{compact ? "Zalo" : t.cta.zalo}</span>
        {!compact && <Arrow className="btn__arrow" />}
      </a>
      <a className="btn btn--wa" href={CONFIG.whatsappUrl(t.cta.waDraft)} target="_blank" rel="noopener noreferrer" data-cta="whatsapp">
        <WaIcon className="btn__ico" />
        <span>{compact ? "WhatsApp" : t.cta.wa}</span>
        {!compact && <Arrow className="btn__arrow" />}
      </a>
    </div>
  );
}

function LangSwitch({ lang, setLang, label }: { lang: Lang; setLang: (l: Lang) => void; label: string }) {
  return (
    <div className="lang" role="group" aria-label={label}>
      {LANGS.map((l) => (
        <button key={l} type="button" className="lang__btn" aria-pressed={lang === l} onClick={() => setLang(l)} lang={l}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/* ---------- 1. Шапка ---------- */

function Header({ t, lang, setLang }: TP & { setLang: (l: Lang) => void }) {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); }
      if (e.key === "Tab" && panel) {
        const f = [btnRef.current!, ...panel.querySelectorAll<HTMLElement>("a,button")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => { document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [open]);

  const links = [
    ["#how", t.nav.how],
    ["#what", t.nav.what],
    ["#price", t.nav.price],
    ["#faq", t.nav.faq],
  ] as const;

  return (
    <header className={"header" + (compact ? " is-compact" : "") + (open ? " is-open" : "")} data-anim="header">
      <div className="header__inner wrap">
        <a className="header__brand" href="#top" aria-label="Sell&Go VIETNAM">
          <Brand />
        </a>
        <span className="header__tag">{t.brandTag}</span>
        <nav className="header__nav" aria-label={t.nav.main}>
          {links.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
        </nav>
        <div className="header__right">
          <LangSwitch lang={lang} setLang={setLang} label={t.nav.lang} />
          <a className="btn btn--ink header__cta" href="#contact">{t.nav.cta}</a>
          <button ref={btnRef} type="button" className="header__burger" aria-expanded={open} aria-controls={panelId} aria-label={open ? t.nav.close : t.nav.menu} onClick={() => setOpen((o) => !o)}>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      <div id={panelId} ref={panelRef} className="header__panel" hidden={!open}>
        <nav aria-label={t.nav.main} className="wrap">
          {links.map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>)}
          <a className="btn btn--ink" href="#contact" onClick={() => setOpen(false)}>{t.nav.cta}</a>
        </nav>
      </div>
    </header>
  );
}

/* ---------- 2. Первый экран ---------- */

function Hero({ t }: TP) {
  const icons = [Chat, Pin, Coins];
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__grid wrap">
        <div className="hero__text">
          <p className="hero__place" data-anim="hero-text"><Pin className="ico" />{t.hero.place}</p>
          <h1 id="hero-title" className="hero__title">
            <span className="hero__l1" data-anim="hero-text">{t.hero.h1a}</span>
            <span className="hero__l2" data-anim="hero-text"><span>{t.hero.h1b}</span></span>
          </h1>
          <p className="hero__edge" data-anim="hero-text">{t.hero.edge}</p>
          <p className="hero__lede" data-anim="hero-text">{t.hero.lede.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</p>
          <div data-anim="hero-text"><MessengerButtons t={t} className="hero__btns" /></div>
          <ul className="hero__points" data-anim="hero-text">
            {t.hero.points.map((p, i) => {
              const I = icons[i];
              return (
                <li key={i}><I className="ico" /><span><b>{p.t}</b><small>{p.d}</small></span></li>
              );
            })}
          </ul>
        </div>
        <div className="hero__scene" aria-hidden="true">
          <div className="hero__bg" data-anim="hero-bg">
            <Pic name="background-danang-bridge" sizes="(min-width: 1024px) 50vw, 100vw" priority />
          </div>
          <div className="hero__layer hero__living" data-anim="hero-living" data-depth="8"><Pic name="hero-living-room" sizes="(min-width: 1024px) 28vw, 52vw" priority /></div>
          <div className="hero__layer hero__boxes" data-anim="hero-boxes" data-depth="14"><Pic name="hero-boxes" sizes="(min-width: 1024px) 20vw, 40vw" priority /></div>
          <div className="hero__layer hero__scooter" data-anim="hero-scooter" data-depth="12"><Pic name="hero-scooter" sizes="(min-width: 1024px) 18vw, 36vw" priority /></div>
          <div className="hero__layer hero__suitcase" data-anim="hero-suitcase" data-depth="24"><Pic name="hero-suitcase" sizes="(min-width: 1024px) 22vw, 44vw" priority /></div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 3. Ключевые цифры ---------- */

function Glance({ t }: TP) {
  return (
    <section className="glance" aria-label={t.glance.title}>
      <ul className="glance__list wrap">
        {t.glance.items.map((g, i) => (
          <li key={i} className="glance__item" data-anim="glance">
            <b className="glance__n">{g.n}</b>
            <span className="glance__t">{g.t}</span>
            <small className="glance__note">{g.note}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- 4. Как это работает ---------- */

function How({ t }: TP) {
  const pics = ["step-01-photo", "step-02-valuation", "step-03-listing", "step-04-payment"] as const;
  return (
    <section className="how section" id="how" aria-labelledby="how-title">
      <div className="wrap">
        <div className="sec-head sec-head--center">
          <p className="eyebrow">{t.how.eyebrow}</p>
          <h2 id="how-title">{t.how.h2}</h2>
          <p className="sec-head__p">{t.how.p}</p>
        </div>
        <div className="how__track">
          <svg className="how__line how__line--h" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path className="how__path" d="M125 20 C 220 -6, 280 46, 375 20 S 530 -6, 625 20 S 780 46, 875 20" />
          </svg>
          <svg className="how__line how__line--v" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path className="how__path" d="M20 40 L20 960" />
          </svg>
          <ol className="how__steps">
            {t.how.steps.map((s, i) => (
              <li key={i} className={`step step--${i + 1}`} data-anim="step">
                <div className="step__art" aria-hidden="true">
                  <Pic name={pics[i]} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 40vw, 70vw" />
                  {i === 0 && (
                    <>
                      <span className="deco-card deco-card--a" data-anim="deco" />
                      <span className="deco-card deco-card--b" data-anim="deco" />
                    </>
                  )}
                  {i === 1 && (
                    <span className="deco-tag" data-anim="deco"><b>{t.how.tag}</b><small>{t.how.tagSub}</small></span>
                  )}
                  {i === 2 && (
                    <span className="deco-msgs">
                      {t.how.msgs.map((m, k) => <span key={k} className={"deco-msg" + (k === 2 ? " deco-msg--ok" : "")} data-anim="deco" lang={k < 2 ? "vi" : undefined}>{m}</span>)}
                    </span>
                  )}
                  {i === 3 && (
                    <span className="deco-shares">
                      <span className="deco-share deco-share--you" data-anim="deco">{t.how.shareYou}</span>
                      <span className="deco-share deco-share--fee" data-anim="deco">{t.how.shareFee}</span>
                    </span>
                  )}
                </div>
                <div className="step__body">
                  <span className="step__num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- 5. Что продаём ---------- */

function What({ t }: TP) {
  const pics = ["category-scooter", "category-furniture", "category-appliances", "category-electronics", "category-sport", "category-kids", "category-home", "category-other"] as const;
  const motion = [[6, -2], [5, 2], [5, 1], [6, -2], [6, 2], [5, -2], [5, 2], [4, 0]];
  return (
    <section className="what section" id="what" aria-labelledby="what-title">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow">{t.what.eyebrow}</p>
          <h2 id="what-title">{t.what.h2}</h2>
          <p className="sec-head__p">{t.what.p}</p>
        </div>
        <ul className="cats">
          {t.what.items.map((c, i) => (
            <li key={i} className={"cat" + (i === 7 ? " cat--photo" : "")} data-anim="cat" style={{ ["--lift" as string]: `-${motion[i][0]}px`, ["--tilt" as string]: `${motion[i][1]}deg` }}>
              <div className="cat__art" aria-hidden="true"><Pic name={pics[i]} sizes="(min-width: 1024px) 260px, 45vw" /></div>
              <h3 className="cat__t">{c.t}</h3>
              <p className="cat__d">{c.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 6. Комиссия и калькулятор ---------- */

function Price({ t, lang }: TP) {
  return (
    <section className="price section" id="price" aria-labelledby="price-title">
      <div className="wrap price__grid">
        <div className="price__info">
          <p className="eyebrow">{t.price.eyebrow}</p>
          <p className="price__big" aria-hidden="true">{t.price.big}</p>
          <h2 id="price-title"><span className="sr-only">{t.price.big}. </span>{t.price.h2}</h2>
          <ul className="price__list">
            {t.price.list.map((l, i) => <li key={i}><Check className="ico" />{l}</li>)}
          </ul>
          <p className="price__no">{t.price.noPrepay}</p>
          <div className="price__own">
            <h3 className="price__own-t">{t.price.ownT}</h3>
            <p>{t.price.ownD}</p>
          </div>
          <div className="price__deco" aria-hidden="true">
            <div className="price__calc" data-anim="fin-calc"><Pic name="finance-calculator" sizes="(min-width: 1024px) 220px, 40vw" /></div>
            <div className="price__money" data-anim="fin-money"><Pic name="finance-money" sizes="(min-width: 1024px) 240px, 44vw" /></div>
          </div>
        </div>
        <Calculator t={t} lang={lang} />
      </div>
    </section>
  );
}

/* ---------- 7. История ---------- */

function Story({ t }: TP) {
  const s = t.story;
  if (!CONFIG.storyApproved) {
    return (
      <section className="story section" id="story" aria-labelledby="story-title">
        <div className="wrap story__text">
          <p className="eyebrow">{s.eyebrow}</p>
          <h2 id="story-title" data-anim="story">{s.h2}</h2>
          {s.neutral.map((p, i) => <p key={i} className="story__p" data-anim="story">{p}</p>)}
        </div>
      </section>
    );
  }
  const pics = ["hero-living-room", "hero-suitcase", "step-03-listing", "step-04-payment"] as const;
  return (
    <section className="story section" id="story" aria-labelledby="story-title">
      <div className="wrap">
        <div className="story__head">
          <p className="eyebrow">{s.eyebrow}</p>
          <h2 id="story-title" data-anim="story">{s.title}</h2>
          <blockquote className="story__quote" data-anim="story">
            <p>{s.quote}</p>
            <footer className="story__sign">
              <span className="story__avatar" aria-hidden="true">{s.sign.slice(0, 1)}</span>
              <span><b>{s.sign}</b><small>{s.role}</small></span>
            </footer>
          </blockquote>
        </div>
        <ol className="chapters">
          {s.chapters.map((c, i) => (
            <li key={i} className="chapter" data-anim="chapter">
              <div className="chapter__art" aria-hidden="true"><Pic name={pics[i]} sizes="(min-width: 1024px) 220px, 40vw" /></div>
              <div className="chapter__body">
                <span className="chapter__when">{c.when}</span>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <ul className="story__stats">
          {s.stats.map((x, i) => (
            <li key={i} data-anim="story-stat"><b>{x.n}</b><span>{x.t}</span></li>
          ))}
        </ul>
        <p className="story__closing" data-anim="story">{s.closing}</p>
      </div>
    </section>
  );
}

/* ---------- 8. FAQ ---------- */

function Faq({ t }: TP) {
  const [open, setOpen] = useState<number | null>(null);
  const base = useId();
  return (
    <section className="faq section" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <div className="sec-head">
          <p className="eyebrow">{t.faq.eyebrow}</p>
          <h2 id="faq-title">{t.faq.h2}</h2>
        </div>
        <div className="faq__list">
          {t.faq.items.map((f, i) => {
            const isOpen = open === i;
            const bid = `${base}-b${i}`, pid = `${base}-p${i}`;
            return (
              <div key={i} className={"faq__item" + (isOpen ? " is-open" : "")}>
                <h3 className="faq__h">
                  <button id={bid} type="button" className="faq__q" aria-expanded={isOpen} aria-controls={pid} onClick={() => setOpen(isOpen ? null : i)}>
                    <span>{f.q}</span>
                    <Plus className="faq__plus" />
                  </button>
                </h3>
                <div id={pid} role="region" aria-labelledby={bid} className="faq__a" data-open={isOpen}>
                  <div className="faq__a-inner"><p>{f.a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- 9. Финальный призыв ---------- */

function Final({ t }: TP) {
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(t.cta.waDraft); setCopied("ok"); }
    catch { setCopied("fail"); }
  };
  useEffect(() => setCopied(""), [t]);
  return (
    <section className="final section" id="contact" aria-labelledby="final-title">
      <div className="wrap">
        <div className="final__panel">
          <div className="final__bg" data-anim="final-bg" aria-hidden="true">
            <Pic name="background-danang-coast" sizes="(min-width: 1280px) 1280px, 100vw" />
          </div>
          <div className="final__card">
            <p className="eyebrow">{t.final.eyebrow}</p>
            <h2 id="final-title">{t.final.h2}</h2>
            <p className="final__p">{t.final.p}</p>
            <MessengerButtons t={t} />
            <p className="final__phone">
              <small>{t.final.phone}</small>
              <a href={`tel:+${CONFIG.phoneE164}`}>{CONFIG.phoneDisplay}</a>
            </p>
            <div className="final__copy">
              <p className="final__draft" id="zalo-draft">{t.cta.waDraft}</p>
              <button type="button" className="link-btn" onClick={copy} aria-describedby="zalo-draft">{t.cta.copy}</button>
              <span className="final__copied" role="status">{copied === "ok" ? t.cta.copied : copied === "fail" ? t.cta.copyFail : ""}</span>
            </div>
          </div>
          <div className="final__suitcase" data-anim="final-suitcase" aria-hidden="true">
            <Pic name="final-suitcase" sizes="(min-width: 1024px) 300px, 50vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 10. Подвал ---------- */

function Footer({ t, lang, setLang }: TP & { setLang: (l: Lang) => void }) {
  const { privacy, terms } = CONFIG.legal;
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div className="footer__about">
          <Brand small />
          <p>{t.footer.about}</p>
          <p className="footer__city"><Pin className="ico" />{t.footer.city}</p>
        </div>
        <div>
          <h2 className="footer__h">{t.footer.contacts}</h2>
          <ul className="footer__list">
            <li><a href={`tel:+${CONFIG.phoneE164}`}>{CONFIG.phoneDisplay}</a></li>
            <li><a href={CONFIG.zaloUrl} target="_blank" rel="noopener noreferrer">Zalo</a></li>
            <li><a href={CONFIG.whatsappUrl(t.cta.waDraft)} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
          </ul>
        </div>
        <div className="footer__side">
          <LangSwitch lang={lang} setLang={setLang} label={t.nav.lang} />
          {(privacy || terms) && (
            <ul className="footer__legal">
              {privacy && <li><a href={privacy}>{t.footer.privacy}</a></li>}
              {terms && <li><a href={terms}>{t.footer.terms}</a></li>}
            </ul>
          )}
          <p className="footer__copy">© 2026 {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Мобильная панель ---------- */

function MobileBar({ t }: TP) {
  return (
    <div className="mbar" role="complementary" aria-label={t.mobileBar}>
      <MessengerButtons t={t} compact />
    </div>
  );
}
