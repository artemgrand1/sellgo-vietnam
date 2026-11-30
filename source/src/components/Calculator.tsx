import { useEffect, useId, useMemo, useRef, useState } from "react";
import { compute, formatPlain, formatVnd, parsePrice, type Rate } from "../calc";
import type { Dict, Lang } from "../i18n";

type Props = { t: Dict; lang: Lang };

export function Calculator({ t, lang }: Props) {
  // Сумма и ставка живут здесь и не сбрасываются при смене языка
  const [raw, setRaw] = useState("4000000");
  const [rate, setRate] = useState<Rate>(15);
  const [live, setLive] = useState("");
  const id = useId();

  const parsed = useMemo(() => parsePrice(raw), [raw]);
  const res = parsed.ok ? compute(parsed.value, rate) : null;

  // Отображение в поле: переформатируем по локали, если ввод корректен
  const display = parsed.ok ? formatPlain(parsed.value, lang) : raw;

  // Спокойное озвучивание результата для скринридера (после паузы ввода)
  const timer = useRef<number>();
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (res) setLive(t.calc.live(formatVnd(res.price, lang), formatVnd(res.fee, lang), formatVnd(res.payout, lang), rate));
      else if (!parsed.ok) setLive(t.calc.errors[parsed.error]);
    }, 700);
    return () => window.clearTimeout(timer.current);
  }, [raw, rate, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const youPct = res && res.price > 0n ? 100 - rate : 0;
  const feePct = res && res.price > 0n ? rate : 0;

  return (
    <div className="calc" data-anim="calc">
      <h3 className="calc__title">{t.calc.title}</h3>

      <label className="calc__label" htmlFor={`${id}-price`}>{t.calc.label}</label>
      <div className={"calc__field" + (!parsed.ok && parsed.error !== "empty" ? " is-error" : "")}>
        <input
          id={`${id}-price`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={t.calc.placeholder}
          value={display}
          onChange={(e) => setRaw(e.target.value)}
          aria-invalid={!parsed.ok && parsed.error !== "empty"}
          aria-describedby={`${id}-msg ${id}-note`}
        />
        <span aria-hidden="true">₫</span>
      </div>
      <p id={`${id}-msg`} className={"calc__msg" + (!parsed.ok && parsed.error !== "empty" ? " is-error" : "")}>
        {!parsed.ok ? t.calc.errors[parsed.error] : " "}
      </p>

      <fieldset className="calc__rate">
        <legend>{t.calc.rate}</legend>
        {([15, 20, 25, 30] as const).map((r) => (
          <label key={r} className="calc__chip">
            <input type="radio" name={`${id}-rate`} value={r} checked={rate === r} onChange={() => setRate(r)} />
            <span>{r}%</span>
          </label>
        ))}
      </fieldset>

      <div className="calc__ex">
        <span>{t.calc.examples}</span>
        <div className="calc__ex-btns">
          {t.calc.ex.map((e) => (
            <button key={e.t} type="button" className="calc__ex-btn" onClick={() => setRaw(String(e.v))}>
              {e.t} <small>{formatPlain(BigInt(e.v), lang)} ₫</small>
            </button>
          ))}
        </div>
      </div>

      <dl className="calc__res">
        <div><dt>{t.calc.sale}</dt><dd>{res ? formatVnd(res.price, lang) : "—"}</dd></div>
        <div><dt>{t.calc.fee} ({rate}%)</dt><dd>{res ? formatVnd(res.fee, lang) : "—"}</dd></div>
        <div className="calc__total"><dt>{t.calc.you}</dt><dd>{res ? formatVnd(res.payout, lang) : "—"}</dd></div>
      </dl>

      <div className="calc__bar" aria-hidden="true">
        <span className="calc__bar-you" style={{ width: `${youPct}%` }} />
        <span className="calc__bar-fee" style={{ width: `${feePct}%` }} />
      </div>
      <div className="calc__legend">
        <span><i className="dot dot--you" />{t.calc.barYou} {res ? `${100 - rate}%` : "—"}</span>
        <span><i className="dot dot--fee" />{t.calc.barFee} {res ? `${rate}%` : "—"}</span>
      </div>

      <p id={`${id}-note`} className="calc__note">{t.calc.note}</p>
      <p className="sr-only" aria-live="polite">{live}</p>
    </div>
  );
}
