import images from "../images.json";

type Name = keyof typeof images;
type Props = {
  name: Name;
  sizes: string;
  alt?: string;
  priority?: boolean;
  className?: string;
};

/** Адаптивная картинка из public/img: srcset по доступным ширинам, размеры для CLS, ленивая загрузка ниже первого экрана. */
export function Pic({ name, sizes, alt = "", priority = false, className }: Props) {
  const m = images[name];
  const srcSet = m.widths.map((w) => `img/${name}-${w}.webp ${w}w`).join(", ");
  const largest = m.widths[m.widths.length - 1];
  return (
    <img
      className={className}
      src={`img/${name}-${largest}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={m.w}
      height={m.h}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      // @ts-expect-error — атрибут fetchpriority пока не описан в типах React 18
      fetchpriority={priority ? "high" : undefined}
      draggable={false}
    />
  );
}
