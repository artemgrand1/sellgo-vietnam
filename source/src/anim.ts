import { useEffect, useLayoutEffect, type RefObject } from "react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * Все анимации сайта. Контент виден и без JS: стили по умолчанию показывают элементы в конечном положении,
 * а GSAP только проигрывает вход «из» стартовой точки. При prefers-reduced-motion анимации не создаются.
 * gsap.matchMedia сам снимает твины и ScrollTrigger при смене режима и при размонтировании (revert).
 */
export function useAnimations(root: RefObject<HTMLElement>) {
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let mm: gsap.MatchMedia | undefined;
    try {
      mm = gsap.matchMedia(el);
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
          fine: "(pointer: fine)",
        },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as Record<string, boolean>;
          document.documentElement.classList.add("anim-ready");
          if (!motion) return;
          const q = gsap.utils.selector(el);
          const ease = "power3.out";
          const cleanups: Array<() => void> = [];

          // 1. Шапка: короткий fade
          gsap.from(q('[data-anim="header"]'), { autoAlpha: 0, duration: 0.4, ease: "power1.out" });

          // 2. Hero: текст каскадом, слои с разной амплитудой
          const tl = gsap.timeline({ defaults: { ease } });
          // Текст и фон первого экрана анимирует CSS с первой отрисовки (см. styles.css), здесь — предметные слои
          tl.from(q('[data-anim="hero-living"]'), { autoAlpha: 0, scale: 0.98, duration: 0.8 }, 0.15)
            .from(q('[data-anim="hero-boxes"]'), { x: -18, autoAlpha: 0, duration: 0.7 }, 0.25)
            .from(q('[data-anim="hero-scooter"]'), { x: 20, rotate: 2, autoAlpha: 0, duration: 0.7 }, 0.32)
            .from(q('[data-anim="hero-suitcase"]'), { y: 24, autoAlpha: 0, duration: 0.8 }, 0.38);

          if (desktop) {
            // Параллакс слоёв на прокрутке (только десктоп): глубина из data-depth
            q(".hero__layer").forEach((layer: Element) => {
              const depth = Number((layer as HTMLElement).dataset.depth || 8);
              gsap.to(layer, { y: depth, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 } });
            });
            gsap.fromTo(q(".hero__bg img"), { yPercent: 0 }, { y: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 } });
            // Курсорный параллакс — только зона Hero и только чемодан (rotateY до 3°)
            const scene = q(".hero__scene")[0] as HTMLElement | undefined;
            const suit = q(".hero__suitcase img")[0];
            if (scene && suit && (ctx.conditions as Record<string, boolean>).fine) {
              const rot = gsap.quickTo(suit, "rotationY", { duration: 0.6, ease: "power2.out" });
              const onMove = (e: PointerEvent) => {
                const r = scene.getBoundingClientRect();
                rot(((e.clientX - r.left) / r.width - 0.5) * 6);
              };
              const onLeave = () => rot(0);
              scene.addEventListener("pointermove", onMove);
              scene.addEventListener("pointerleave", onLeave);
              cleanups.push(() => { scene.removeEventListener("pointermove", onMove); scene.removeEventListener("pointerleave", onLeave); });
            }
          }

          // Анимации ниже первого экрана создаём отдельной задачей, чтобы не удлинять первую загрузку
          const timer = window.setTimeout(() => ctx.add(() => {
          // 3. Цифры: короткое последовательное появление один раз
          gsap.from(q('[data-anim="glance"]'), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease, scrollTrigger: { trigger: ".glance", start: "top 85%", once: true } });

          // 4. Шаги: reveal снизу, линия прорисовывается по мере прокрутки
          q('[data-anim="step"]').forEach((step: Element, i: number) => {
            const img = step.querySelector(".step__art img");
            const decos = step.querySelectorAll('[data-anim="deco"]');
            const stl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 82%", once: true } });
            stl.from(step, { y: 16, autoAlpha: 0, duration: 0.6, ease })
              .from(img, i === 3 ? { scale: 0.98, y: 16, duration: 0.6, ease } : { y: 16, duration: 0.6, ease }, 0);
            if (decos.length) stl.from(decos, { autoAlpha: 0, y: 8, x: i === 0 ? -10 : 0, duration: 0.4, stagger: 0.18, ease: "power2.out" }, 0.35);
          });
          q(".how__path").forEach((path: Element) => {
            const p = path as SVGPathElement;
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
            gsap.to(p, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".how__track", start: "top 75%", end: "bottom 60%", scrub: true } });
          });

          // 5. Категории: короткий каскад при первом входе (на десктопе hover делает CSS)
          gsap.from(q('[data-anim="cat"]'), { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease, scrollTrigger: { trigger: ".cats", start: "top 85%", once: true } });

          // 6. Комиссия: калькулятор-декор, затем деньги
          const ftl = gsap.timeline({ scrollTrigger: { trigger: ".price", start: "top 75%", once: true } });
          ftl.from(q('[data-anim="fin-calc"]'), { y: 16, autoAlpha: 0, duration: 0.6, ease })
            .from(q('[data-anim="fin-money"]'), { x: 12, autoAlpha: 0, duration: 0.6, ease }, 0.2)
            .from(q('[data-anim="calc"]'), { y: 16, autoAlpha: 0, duration: 0.6, ease }, 0);

          // 7. История: мягкое появление текста
          gsap.from(q('[data-anim="story"]'), { y: 12, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease, scrollTrigger: { trigger: ".story", start: "top 80%", once: true } });
          gsap.from(q('[data-anim="chapter"]'), { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.12, ease, scrollTrigger: { trigger: ".chapters", start: "top 82%", once: true } });
          gsap.from(q('[data-anim="story-stat"]'), { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease, scrollTrigger: { trigger: ".story__stats", start: "top 90%", once: true } });

          // 9. Финал: фон и чемодан входят независимо
          gsap.from(q('[data-anim="final-suitcase"]'), { y: 20, scale: 0.97, autoAlpha: 0, duration: 0.7, ease, scrollTrigger: { trigger: ".final", start: "top 75%", once: true } });
          if (desktop) {
            gsap.from(q('[data-anim="final-bg"] img'), { scale: 1.03, autoAlpha: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: ".final", start: "top 80%", once: true } });
          }
          }), 60);
          cleanups.push(() => window.clearTimeout(timer));
          return () => cleanups.forEach((fn) => fn());
        },
      );
    } catch (err) {
      document.documentElement.classList.add("anim-ready");
      // Если анимация не инициализировалась, контент остаётся видимым в конечном положении
      console.warn("Animations disabled:", err);
      mm?.revert();
    }
    return () => mm?.revert();
  }, [root]);
}
