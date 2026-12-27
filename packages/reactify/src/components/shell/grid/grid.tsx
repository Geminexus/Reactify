import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";

import { type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { spaceScale, type SpaceToken } from "../../../lib/space";
import { cn } from "../../../lib/utils";
import { Reveal, type RevealEffect } from "../../content/reveal/reveal";

/** Os atributos `data-*` estáveis do `Grid`. */
export const gridStates = [
  { part: "root", attr: "data-fit", values: ["fit", "fill"], when: "O modo de encaixe (`fit`)." },
] as const satisfies readonly StateAttribute<"root">[];

export interface GridProps extends Omit<ComponentPropsWithRef<"div">, "className">, KitCommonProps {
  /** Os itens da grade. */
  children: ReactNode;
  /**
   * A menor largura de um item: a grade põe quantas colunas couberem com ao
   * menos essa largura, sem breakpoint. Número é rem; texto, qualquer
   * comprimento CSS. Padrão: 16 (rem).
   */
  minItemWidth?: number | string | undefined;
  /** O máximo de colunas, por mais larga que a grade fique. Sem ele, quantas couberem. */
  maxColumns?: number | undefined;
  /** O espaço entre os itens: um token, ou um por eixo. Padrão: `"md"`. */
  gap?: SpaceToken | { x?: SpaceToken; y?: SpaceToken } | undefined;
  /**
   * `fit` (padrão) estica os itens para ocupar a linha toda; `fill` mantém a
   * largura das colunas mesmo com poucos itens (dois cartões não viram duas
   * metades da tela).
   */
  fit?: "fit" | "fill" | undefined;
  /**
   * Os itens entram em cascata quando a rolagem chega na grade (o `Reveal`
   * com `stagger`): `true` usa o efeito padrão, ou escolha o efeito. O que já
   * está à vista ao carregar não anima. Padrão: `false`.
   */
  reveal?: boolean | RevealEffect | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
}

const space = (token: SpaceToken) => `calc(var(--spacing) * ${spaceScale[token]})`;

/**
 * Grade que se ajusta sozinha à largura: quantas colunas couberem com a
 * largura mínima pedida, sem breakpoint e seguindo o contêiner (dentro de um
 * cartão ou de uma coluna, ela se ajusta ao espaço que tem). Para colunas
 * com proporção fixa (8 + 4), use `Row` e `Col`.
 *
 * @example
 * <Grid minItemWidth={14}>
 *   {products.map((product) => <Card key={product.id} title={product.name} />)}
 * </Grid>
 */
export function Grid(props: GridProps) {
  const {
    children,
    minItemWidth = 16,
    maxColumns,
    gap = "md",
    fit = "fit",
    reveal = false,
    className,
    style,
    ...rest
  } = useKitDefaults("Grid", props);
  const min = typeof minItemWidth === "number" ? `${minItemWidth}rem` : minItemWidth;
  const gapX = space(typeof gap === "string" ? gap : (gap.x ?? "md"));
  const gapY = space(typeof gap === "string" ? gap : (gap.y ?? "md"));
  if (maxColumns !== undefined && !(Number.isInteger(maxColumns) && maxColumns >= 1)) {
    warnOnce(
      `Grid: \`maxColumns\` deve ser um inteiro a partir de 1 (recebeu ${String(maxColumns)}). Ignorado.`,
    );
  }
  const capped = maxColumns !== undefined && Number.isInteger(maxColumns) && maxColumns >= 1;
  // Com teto de colunas, a largura mínima nunca fica abaixo da fatia de uma
  // coluna (a largura menos os espaços, dividida pelo teto).
  const floor = capped ? `max(${min}, (100% - ${gapX} * ${maxColumns - 1}) / ${maxColumns})` : min;
  const root = {
    ...rest,
    "data-slot": "grid",
    "data-fit": fit,
    className: cn("grid min-w-0", className),
    style: {
      ...style,
      // O `min(100%, …)` evita o estouro quando o contêiner é mais estreito
      // que a largura mínima.
      gridTemplateColumns: `repeat(auto-${fit}, minmax(min(100%, ${floor}), 1fr))`,
      columnGap: gapX,
      rowGap: gapY,
    } as CSSProperties,
  };
  if (reveal !== false) {
    return (
      <Reveal {...root} stagger effect={reveal === true ? undefined : reveal}>
        {children}
      </Reveal>
    );
  }
  return <div {...root}>{children}</div>;
}
