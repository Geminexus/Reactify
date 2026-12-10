import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";

import {
  kitBreakpoints,
  resolveResponsive,
  type KitBreakpoint,
  type KitBreakpointName,
  type Responsive,
} from "../../../lib/breakpoints";
import { warnOnce } from "../../../lib/dev-warning";
import type { ScrollRowArrows } from "./scroll-row.styles";

/*
 * O item composto da `ScrollRow` e a leitura dos filhos diretos, com os
 * avisos de uso (regra 5). Mora fora do `scroll-row.tsx` só pelo tamanho.
 */

/** O estado de um item, para o conteúdo em função (regra 6). */
export interface ScrollRowItemState {
  value: string | undefined;
  selected: boolean;
  /** O motivo (`string`) ou `true`, para o controle de dentro mostrar. */
  disabled: boolean | string;
  /** Marca este item (sem efeito se desabilitado ou já marcado). */
  select: () => void;
  /** Traz este item à vista; `"center"` o centraliza. */
  reveal: (align?: "nearest" | "center") => void;
}

export interface ScrollRowItemProps extends Omit<ComponentProps<"li">, "children" | "value"> {
  /** Valor do item na seleção. Único na fileira. */
  value?: string;
  /**
   * Não se marca; `string` é o motivo, repassado ao conteúdo: o `Button` de
   * dentro o mostra com `disabled={disabled}`; o `Chip` não mostra motivo e
   * recebe `disabled={disabled !== false}`. `true` também tira o item das
   * setas do teclado; com motivo, ele fica.
   */
  disabled?: boolean | string;
  /** O conteúdo, ou uma função do estado (`selected`, `select`, `disabled`, `reveal`). */
  children: ReactNode | ((state: ScrollRowItemState) => ReactNode);
}

/**
 * Um item da `ScrollRow` com valor e estado. Ponha-o como **filho direto** da
 * fileira: ela o desenha como o `li` (a parte `item`), com as props nativas,
 * o `data-selected` e o estado para o conteúdo em função. Marcar é explícito,
 * pelo `select()`: o clique no item não marca sozinho, e um botão secundário
 * dentro do card não marca. O estado anunciado é do controle de dentro
 * (`selected` no `Chip`, `aria-current` no link).
 *
 * @example
 * <ScrollRowItem value="calcados">{({ selected, select }) => <Chip selected={selected} onClick={select}>Calçados</Chip>}</ScrollRowItem>
 */
export function ScrollRowItem(props: ScrollRowItemProps) {
  // A fileira desenha os filhos diretos; chegar aqui é uso fora dela.
  warnOnce(
    "ScrollRowItem fora de uma ScrollRow (ou embrulhado em outro componente): " +
      "ponha-o como filho direto da `ScrollRow`, que o desenha com valor e estado.",
  );
  const { value, disabled = false, children, ...rest } = props;
  const content =
    typeof children === "function"
      ? children({ value, selected: false, disabled, select: noop, reveal: noop })
      : children;
  return <li {...rest}>{content}</li>;
}

/** Um filho direto, já lido: as props do item e se veio de um `ScrollRowItem`. */
export interface Entry {
  key: string;
  props: ScrollRowItemProps;
}

// Os filhos diretos (arrays achatados; um `Fragment` conta como um item).
export function readEntries(children: ReactNode): Entry[] {
  return Children.toArray(children).map((child, index) => {
    const key = isValidElement(child) && child.key !== null ? child.key : String(index);
    if (isValidElement(child) && child.type === ScrollRowItem) {
      return { key, props: child.props as ScrollRowItemProps };
    }
    return { key, props: { children: child } };
  });
}

// Os avisos de uso (regra 5), lidos só dos filhos e das props.
export function warnUsage(
  entries: readonly Entry[],
  given: { value: string | null | undefined; label: string | undefined },
) {
  const values = entries.map((entry) => entry.props.value).filter((v) => v !== undefined);
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      warnOnce(`ScrollRow: \`value\` "${value}" repetido entre itens; cada item precisa do seu.`);
    }
    seen.add(value);
  }
  const { value, label } = given;
  if (value !== undefined && value !== null) {
    if (values.length === 0) {
      warnOnce(
        `ScrollRow: \`value\` "${value}" sem seleção possível: nenhum \`ScrollRowItem\` tem \`value\`. ` +
          "Embrulhe os itens em `ScrollRowItem` com `value`.",
      );
    } else if (!seen.has(value)) {
      warnOnce(
        `ScrollRow: o valor "${value}" não está nos itens (${values.map((v) => `"${v}"`).join(", ")}).`,
      );
    }
  }
  if (values.length > 0 && !label) {
    warnOnce(
      "ScrollRow com seleção e sem `label`: o grupo fica sem nome no leitor de tela. " +
        'Passe `label` ("Categorias de produto").',
    );
  }
}

const BREAKPOINTS: readonly KitBreakpointName[] = ["base", ...kitBreakpoints];

// `arrows` em `never` e `swipe` em `false` no mesmo breakpoint: nada rola pelo
// mouse nem pelo toque. A conta é pura, por breakpoint, sem DOM.
export function warnUnreachable(
  arrows: Responsive<ScrollRowArrows>,
  swipe: Responsive<boolean>,
  mobileBreakpoint: KitBreakpoint,
) {
  const stuck = BREAKPOINTS.filter(
    (name) =>
      resolveResponsive(arrows, name, { mobileBreakpoint, fallback: "auto" }) === "never" &&
      resolveResponsive(swipe, name, { mobileBreakpoint, fallback: true }) === false,
  );
  if (stuck.length === 0) return;
  warnOnce(
    `ScrollRow: \`arrows\` "never" e \`swipe\` false em ${stuck.map((name) => `\`${name}\``).join(", ")}: ` +
      "o conteúdo escondido fica inalcançável no mouse e no toque. Ligue as setas ou o gesto nesse breakpoint.",
  );
}

// O estado anunciado do item marcado mora no controle de dentro.
export const ANNOUNCED_STATE =
  '[aria-pressed]:not([aria-pressed="false"]), [aria-selected="true"], [aria-current]:not([aria-current="false"]), [aria-checked="true"]';
export const CURRENT_LINK = '[aria-current]:not([aria-current="false"])';

function noop() {}
