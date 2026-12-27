import { Children, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";

import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";

/** As partes do `Marquee` que aceitam classe em `classNames`. */
export const marqueeParts = ["track", "item"] as const;
export type MarqueePart = (typeof marqueeParts)[number];

/** Os atributos `data-*` estáveis do `Marquee`. */
export const marqueeStates = [
  {
    part: "root",
    attr: "data-direction",
    values: ["left", "right"],
    when: "O sentido (`direction`).",
  },
  {
    part: "root",
    attr: "data-pause-on-hover",
    when: "Para com o mouse ou o foco em cima (`pauseOnHover`).",
  },
] as const satisfies readonly StateAttribute<MarqueePart | "root">[];

export interface MarqueeProps
  extends Omit<ComponentPropsWithRef<"div">, "className">, KitCommonProps {
  /** Os itens da faixa (logos, depoimentos curtos, selos). */
  children: ReactNode;
  /** Quanto uma volta completa leva, em segundos. Padrão: 40. */
  duration?: number | undefined;
  /** Para onde a faixa anda. Padrão: `"left"`. */
  direction?: "left" | "right" | undefined;
  /** Para enquanto o mouse ou o foco estão em cima. Padrão: `true`. */
  pauseOnHover?: boolean | undefined;
  /** Esmaece as duas pontas, para os itens entrarem e saírem aos poucos. Padrão: `true`. */
  fade?: boolean | undefined;
  /**
   * O alinhamento dos itens na altura da faixa: `center`, ou `stretch` para
   * cartões de mesma altura. Padrão: `"center"`.
   */
  align?: "center" | "stretch" | undefined;
  /** O espaço entre os itens, em rem. Padrão: 3. */
  gap?: number | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`marqueeParts`): `track` (a faixa que anda) e `item`. */
  classNames?: ClassNames<MarqueePart> | undefined;
}

/**
 * Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos
 * curtos. A lista é desenhada duas vezes para o laço não ter emenda; a
 * segunda cópia fica fora do leitor de tela e do Tab. No movimento reduzido
 * a faixa não anda: os itens quebram de linha, todos à vista.
 *
 * É enfeite: nada que a pessoa precise ler ou clicar com pressa vai aqui.
 *
 * @example
 * <Marquee>{logos.map((logo) => <img key={logo.name} src={logo.src} alt={logo.name} />)}</Marquee>
 */
export function Marquee(props: MarqueeProps) {
  const {
    children,
    duration = 40,
    direction = "left",
    pauseOnHover = true,
    fade = true,
    align = "center",
    gap = 3,
    className,
    classNames,
    style,
    ...rest
  } = useKitDefaults("Marquee", props);
  const items = Children.toArray(children);
  const list = (copy: boolean) => (
    <ul
      data-slot="marquee-track"
      aria-hidden={copy || undefined}
      // A cópia é só desenho: sai do Tab e do leitor de tela.
      inert={copy || undefined}
      className={cn(
        "motion-marquee m-0 flex min-w-full shrink-0 list-none justify-around gap-(--marquee-gap) p-0 pe-(--marquee-gap)",
        align === "stretch" ? "items-stretch" : "items-center",
        // No movimento reduzido a faixa não anda nem rola: os itens quebram
        // de linha, todos à vista.
        "motion-reduce:min-w-0 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4 motion-reduce:pe-0",
        // No movimento reduzido só a primeira lista aparece.
        copy && "motion-reduce:hidden",
        classNames?.track,
      )}
    >
      {items.map((item, index) => (
        <li
          key={index}
          data-slot="marquee-item"
          className={cn("shrink-0", align === "stretch" && "flex", classNames?.item)}
        >
          {item}
        </li>
      ))}
    </ul>
  );
  return (
    <div
      {...rest}
      data-slot="marquee"
      data-direction={direction}
      data-pause-on-hover={pauseOnHover || undefined}
      className={cn(
        "group/marquee flex w-full min-w-0 overflow-hidden",
        fade &&
          "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:[mask-image:none]",
        className,
      )}
      style={
        {
          ...style,
          "--marquee-duration": `${Math.max(1, duration)}s`,
          "--marquee-gap": `${Math.max(0, gap)}rem`,
        } as CSSProperties
      }
    >
      {list(false)}
      {list(true)}
    </div>
  );
}
