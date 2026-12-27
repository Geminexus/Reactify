import { useState, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";

import { surfaceProps, type KitColor } from "../../../foundations/vocabulary";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import type { PluralForms } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

/**
 * As partes do `Badge` que aceitam classe em `classNames`: `indicator` (a
 * casa do selo: a posição sobre o conteúdo e o anel na cor da superfície) e
 * `content` (o selo em si: a cor, o tamanho e o texto). A raiz é o `className`.
 */
export const badgeParts = ["indicator", "content"] as const;
export type BadgePart = (typeof badgeParts)[number];

/** O canto do conteúdo em que o selo fica. */
export type BadgePlacement = "top-end" | "top-start" | "bottom-end" | "bottom-start";

/** A forma do conteúdo, que decide onde fica o canto: retângulo ou círculo. */
export type BadgeOverlap = "rectangular" | "circular";

/** Os atributos `data-*` estáveis do `Badge`. */
export const badgeStates = [
  { part: "root", attr: "data-inline", when: "Sem `children`: o selo vai em linha, no fluxo." },
  {
    part: "indicator",
    attr: "data-invisible",
    when: "O selo está escondido: `invisible`, ou a contagem é zero sem `showZero`.",
  },
  { part: "indicator", attr: "data-dot", when: "O selo é um ponto (`dot`), sem texto." },
  {
    part: "indicator",
    attr: "data-placement",
    values: ["top-end", "top-start", "bottom-end", "bottom-start"],
    when: "O canto do conteúdo em que o selo fica (`placement`).",
  },
  { part: "content", attr: "data-pulse", when: "O selo pulsa (`pulse`): há novidade agora." },
] as const satisfies readonly StateAttribute<BadgePart>[];

export interface BadgeProps
  extends
    Omit<ComponentPropsWithRef<"span">, "color" | "content" | "className" | "children">,
    KitCommonProps {
  /**
   * O conteúdo que recebe o selo no canto: um botão de ícone, um avatar, uma
   * aba. Sem ele, o selo vai em linha, no fluxo do texto (ao lado de um
   * rótulo de menu, num título).
   */
  children?: ReactNode | undefined;
  /**
   * O que o selo mostra. Número é contagem: passa pelo `max`, é formatado
   * pelo `locale` e some no zero (salvo `showZero`). Texto ou nó ("novo", um
   * ícone) aparece como veio. Sem `content` e sem `dot`, não há selo.
   */
  content?: ReactNode | undefined;
  /** O teto da contagem visível: acima dele, o selo mostra "99+". Padrão: `99`. */
  max?: number | undefined;
  /** Só um ponto, sem texto: há novidade, sem dizer quanta. Padrão: `false`. */
  dot?: boolean | undefined;
  /** Mostra o selo com a contagem em zero. Padrão: `false` (o zero some). */
  showZero?: boolean | undefined;
  /** Esconde o selo (animado), sem tirar o conteúdo. Padrão: `false`. */
  invisible?: boolean | undefined;
  /** Um tom do kit ou uma cor CSS. Padrão: `"primary"`. */
  color?: KitColor | undefined;
  /** O estilo do selo. Padrão: `"flat"` (cheio). */
  variant?: "flat" | "tonal" | "outlined" | undefined;
  /** O tamanho do selo. Padrão: `"md"`. */
  size?: "sm" | "md" | "lg" | undefined;
  /** O canto do conteúdo em que o selo fica. Padrão: `"top-end"`. */
  placement?: BadgePlacement | undefined;
  /**
   * A forma do conteúdo: `"circular"` leva o selo para cima da borda do
   * círculo (avatar redondo, botão de ícone redondo), em vez do canto da
   * caixa. Padrão: `"rectangular"`.
   */
  overlap?: BadgeOverlap | undefined;
  /**
   * Ajuste fino da posição, em px: um número vale para os dois eixos, o par
   * é `[horizontal, vertical]`. Positivo leva o selo para dentro do conteúdo;
   * negativo, para fora.
   */
  offset?: number | readonly [number, number] | undefined;
  /**
   * Uma onda sai do selo, em laço: use só para a novidade que pede atenção
   * agora. Parada no movimento reduzido. Padrão: `false`.
   */
  pulse?: boolean | undefined;
  /**
   * O que o leitor de tela lê no lugar do texto do selo. Um texto ("Novas
   * mensagens") ou as formas do plural da contagem (`#` vira o número exato,
   * sem o teto do `max`). Sem ele, o texto do selo é lido como está, depois
   * do conteúdo; o ponto (`dot`) sem `label` é só visual.
   *
   * @example
   * label={{ one: "# notificação", other: "# notificações" }}
   */
  label?: string | PluralForms | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`badgeParts`). */
  classNames?: ClassNames<BadgePart> | undefined;
}

// O selo: altura e largura mínima iguais (um dígito sai num círculo) e a
// fonte do `text-count` reduzida para caber. O ponto tem só o lado.
const sizeClasses = {
  sm: {
    count: "h-4 min-w-4 px-1 text-[length:calc(var(--text-count)*0.8)]! leading-[calc(1rem-2px)]!",
    dot: "size-2",
  },
  md: {
    count:
      "h-5 min-w-5 px-1.5 text-[length:calc(var(--text-count)*0.9)]! leading-[calc(1.25rem-2px)]!",
    dot: "size-2.5",
  },
  lg: { count: "h-6 min-w-6 px-2 leading-[calc(1.5rem-2px)]!", dot: "size-3" },
} as const;

// Um selo de um dígito (um círculo) fica com o centro sobre o canto. O mais
// largo cresce para dentro do conteúdo: a sobra para fora é sempre meia
// altura (`--badge-half`), e "99+" não invade o vizinho. A casa encosta no
// canto, mais o recuo do círculo e o `offset` (nas variáveis).
const placementClasses: Record<BadgePlacement, string> = {
  "top-end":
    "top-(--badge-y) end-(--badge-x) -translate-y-1/2 translate-x-(--badge-half) rtl:-translate-x-(--badge-half)",
  "top-start":
    "top-(--badge-y) start-(--badge-x) -translate-y-1/2 -translate-x-(--badge-half) rtl:translate-x-(--badge-half)",
  "bottom-end":
    "bottom-(--badge-y) end-(--badge-x) translate-y-1/2 translate-x-(--badge-half) rtl:-translate-x-(--badge-half)",
  "bottom-start":
    "bottom-(--badge-y) start-(--badge-x) translate-y-1/2 -translate-x-(--badge-half) rtl:translate-x-(--badge-half)",
};

// Meia altura do selo, em passos da escala de espaço (`--spacing`).
const halfSteps = {
  count: { sm: 2, md: 2.5, lg: 3 },
  dot: { sm: 1, md: 1.25, lg: 1.5 },
} as const;

// No círculo, o ponto da borda a 45° fica a (1 - cos 45°) / 2 do lado: 14,6%.
const CIRCLE_INSET = "14.6%";

function isPluralForms(label: BadgeProps["label"]): label is PluralForms {
  return typeof label === "object" && label !== null;
}

/**
 * Selo sobre o canto de qualquer conteúdo: a contagem do que espera a pessoa
 * (notificações no sino, itens no carrinho, pendências numa aba) ou só um
 * ponto de novidade. O número segue o `locale`, para no `max` ("99+") e some
 * no zero; o selo entra e sai animado e ganha um anel na cor da superfície,
 * para se destacar do que cobre. Sem `children`, vai em linha.
 *
 * Para o rótulo em linha com mais peso (situação, filtro, etiqueta), use o
 * `Chip`; para o estado de algo com texto ao lado, o `StatusDot`.
 *
 * @example
 * <Badge content={3}>
 *   <Button size="icon" variant="text" aria-label="Notificações">
 *     <BellIcon aria-hidden />
 *   </Button>
 * </Badge>
 */
export function Badge(props: BadgeProps) {
  const {
    children,
    content,
    max = 99,
    dot = false,
    showZero = false,
    invisible = false,
    color = "primary",
    variant = "flat",
    size = "md",
    placement = "top-end",
    overlap = "rectangular",
    offset,
    pulse = false,
    label,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Badge", props);
  const { formatCount, formatPlural } = useFormat();

  const isCount = typeof content === "number";
  if (isCount && !Number.isFinite(content)) {
    warnOnce("Badge: `content` numérico precisa ser finito; sem contagem válida, o selo some.");
  }
  // A contagem válida: inteira e nunca negativa.
  const count = isCount && Number.isFinite(content) ? Math.max(0, Math.trunc(content)) : undefined;
  const text: ReactNode = isCount
    ? count === undefined
      ? undefined
      : count > max
        ? `${formatCount(max)}+`
        : formatCount(count)
    : content;
  const hasContent = dot || (text !== undefined && text !== null && text !== false && text !== "");
  const isZero = count === 0 && !dot;
  const visible = hasContent && !invisible && !(isZero && !showZero);

  // Na saída, o selo segue com o último texto até sumir: a contagem que zera
  // não troca de "3" para "0" enquanto encolhe.
  const plain = typeof text === "string" ? text : undefined;
  const [lastText, setLastText] = useState(plain);
  if (visible && plain !== lastText) setLastText(plain);
  const shownText = visible || plain === undefined ? text : lastText;

  const inline = children === undefined || children === null;
  // Em linha não há de onde sair animando: escondido, o selo não ocupa lugar.
  if (inline && !visible) return null;

  const accessibleLabel =
    label === undefined
      ? undefined
      : isPluralForms(label)
        ? count === undefined
          ? undefined
          : formatPlural(count, label)
        : label;
  if (isPluralForms(label) && !isCount) {
    warnOnce(
      "Badge: `label` com as formas do plural só vale com `content` numérico; com texto ou `dot`, passe o `label` em texto.",
    );
  }

  const surface = surfaceProps(variant, color, { interactive: false });
  const [dx, dy] = typeof offset === "number" ? [offset, offset] : (offset ?? [0, 0]);
  const inset = overlap === "circular" ? CIRCLE_INSET : "0px";
  const place: CSSProperties | undefined = inline
    ? undefined
    : ({
        "--badge-x": `calc(${inset} + ${dx}px)`,
        "--badge-y": `calc(${inset} + ${dy}px)`,
        "--badge-half": `calc(var(--spacing) * ${halfSteps[dot ? "dot" : "count"][size]})`,
      } as CSSProperties);

  const indicator = (
    <span
      data-slot="badge-indicator"
      data-invisible={!visible || undefined}
      data-dot={dot || undefined}
      data-placement={inline ? undefined : placement}
      // Escondido, sai também da leitura.
      aria-hidden={!visible || undefined}
      className={cn(
        "inline-flex shrink-0 rounded-full",
        !inline && [
          // O anel e o fundo na cor da superfície separam o selo do conteúdo
          // (e dão base opaca aos estilos `tonal` e `outlined`).
          "pointer-events-none absolute z-10 bg-surface ring-2 ring-surface",
          placementClasses[placement],
          "transition-[scale,opacity] duration-(--duration-fast) ease-enter motion-reduce:transition-none",
          "starting:scale-0 starting:opacity-0",
          !visible && "scale-0 opacity-0 ease-exit",
        ],
        classNames?.indicator,
      )}
      style={place}
    >
      <span
        data-slot="badge-content"
        data-pulse={(pulse && visible) || undefined}
        // Com `label`, o leitor de tela ouve o rótulo, não o texto do selo.
        aria-hidden={accessibleLabel !== undefined || undefined}
        className={cn(
          "relative inline-flex items-center justify-center rounded-full border border-transparent text-center text-count whitespace-nowrap",
          dot ? sizeClasses[size].dot : sizeClasses[size].count,
          surface.className,
          // A onda sai por trás do texto, que segue legível.
          pulse && visible && "isolate motion-ping after:-z-10",
          classNames?.content,
        )}
        style={surface.style}
      >
        {dot ? null : shownText}
      </span>
      {accessibleLabel !== undefined && visible && (
        <span className="sr-only">{accessibleLabel}</span>
      )}
    </span>
  );

  return (
    <span
      {...rest}
      data-slot="badge"
      data-inline={inline || undefined}
      className={cn(
        "inline-flex max-w-full shrink-0 align-middle",
        !inline && "relative",
        className,
      )}
    >
      {children}
      {indicator}
    </span>
  );
}
