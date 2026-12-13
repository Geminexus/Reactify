import { useState, type ComponentPropsWithRef, type ReactNode } from "react";

import { useKit } from "../../../lib/kit-provider";
import {
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import type { Responsive } from "../../../lib/breakpoints";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useShellGeometry } from "../../../lib/shell-geometry";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { cn } from "../../../lib/utils";
import { jumpTarget, sectionAt, type ScrollIndexSection } from "./scroll-index-logic";
import { useAlignPosition } from "./use-align-position";
import { useIndexPosition } from "./use-index-position";
import { useRailDrag } from "./use-rail-drag";

export { AZ_INDEX_LABELS, indexPosition, type ScrollIndexSection } from "./scroll-index-logic";

/**
 * A forma da faixa. `column`: todos os rótulos numa coluna clicável ao lado
 * da lista, fixa no topo (o mouse). `strip`: uma faixa fina presa à borda
 * direita da tela, de cima a baixo, para segurar e arrastar o dedo (o toque).
 */
export type ScrollIndexLayout = "column" | "strip";

/** As partes do `ScrollIndex` que aceitam classe em `classNames`. */
export const scrollIndexParts = ["content", "rail", "item", "chip"] as const;
export type ScrollIndexPart = (typeof scrollIndexParts)[number];

/** Os atributos `data-*` estáveis do `ScrollIndex`. */
export const scrollIndexStates = [
  {
    part: "rail",
    attr: "data-visible",
    when: "A faixa à vista (rolando, arrastando, mouse ou foco).",
  },
  { part: "rail", attr: "data-dragging", when: "O dedo arrastando pela faixa (`strip`)." },
  { part: "rail", attr: "data-layout", when: "A forma em vigor: `column` ou `strip`." },
  { part: "item", attr: "data-active", when: "A seção no topo da área visível (ou sob o dedo)." },
  { part: "item", attr: "data-disabled", when: "Rótulo sem itens (sem seção em `sections`)." },
  { part: "chip", attr: "data-visible", when: "O chip à vista (rolando ou arrastando)." },
] as const satisfies readonly StateAttribute<ScrollIndexPart>[];

/** As props do `ScrollIndex` que aceitam valor por breakpoint. */
export const scrollIndexResponsiveProps = ["layout"] as const;

/** O que os slots do `ScrollIndex` recebem. */
export interface ScrollIndexSlotVars {
  /** O chip: o rótulo da seção à vista. */
  chip: { label: string };
  /** Cada rótulo da faixa. */
  item: { label: string; present: boolean; active: boolean };
}

/**
 * Slots do `ScrollIndex`: `chip` troca o conteúdo do chip da seção; `item`, o
 * conteúdo de cada rótulo da faixa (o botão, o clique e o teclado seguem do
 * kit).
 */
export type ScrollIndexSlots = Slots<ScrollIndexSlotVars>;

export interface ScrollIndexProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /**
   * Onde cada seção começa, em ordem: o rótulo e a posição do primeiro item
   * (o `data-index-pos` dele). Sem seções (uma ordem que não é por nome), a
   * faixa e o chip não aparecem.
   */
  sections: ReadonlyArray<ScrollIndexSection>;
  /**
   * Os rótulos da faixa, em ordem, inclusive os sem itens (aparecem
   * apagados). Padrão: os rótulos de `sections`. Para o A–Z completo,
   * `AZ_INDEX_LABELS`.
   */
  labels?: ReadonlyArray<string> | undefined;
  /**
   * Chamada no salto, com a seção e a posição do primeiro item dela: a lista
   * carregada sob demanda traz os itens da seção (a página dela). O kit leva
   * o item da posição para logo abaixo da faixa do topo assim que ele é
   * desenhado. Sem ela, os itens já estão todos na lista e o kit só rola.
   */
  onJump?: ((label: string, offset: number) => void) | undefined;
  /** Nome acessível da faixa. Padrão: `messages.scrollIndex`. */
  label?: string | undefined;
  /**
   * A forma da faixa: `column` (coluna ao lado) ou `strip` (faixa na borda
   * para arrastar). Aceita valor por breakpoint, resolvido por JS. Padrão:
   * `{ mobile: "strip" }` (a faixa no celular, a coluna acima dele).
   */
  layout?: Responsive<ScrollIndexLayout> | undefined;
  /**
   * A faixa fixa sobre a lista no topo (uma barra de abas), em px: o item
   * do salto fica logo abaixo dela, e o chip e a coluna também. Padrão: o
   * topo coberto pela casca (`useShellGeometry().insets.top`).
   */
  inset?: number | undefined;
  /** O rolador quando não é o `main` da casca nem a tela (como na `List`). */
  scrollRoot?: Element | null | undefined;
  /** Quanto tempo depois da rolagem parar a faixa e o chip somem, em ms. Padrão: 600. */
  hideDelay?: number | undefined;
  /** Quanto o dedo repousa num rótulo da `strip` antes do salto, em ms. Padrão: 140. */
  dragDelay?: number | undefined;
  /** A lista indexada (`List` ou `DataTable`), com os itens marcados por `indexPosition`. */
  children: ReactNode;
  /** Classes da raiz (a grade da lista e da coluna). */
  className?: string | undefined;
  /** Classes por parte (`scrollIndexParts`): `content`, `rail`, `item` e `chip`. */
  classNames?: ClassNames<ScrollIndexPart> | undefined;
  slots?: ScrollIndexSlots | undefined;
}

/**
 * Índice de rolagem rápida (o A–Z dos contatos) ao lado de uma lista longa,
 * com seções livres (letras, anos, estados). No mouse, uma coluna de rótulos
 * clicáveis ao lado da lista; no toque, uma faixa presa à borda direita, de
 * segurar e arrastar (o salto espera o dedo repousar e acontece na hora ao
 * soltar). As duas aparecem enquanto a lista rola e somem com fade um pouco
 * depois de ela parar; o mouse ou o foco na coluna e um toque na faixa as
 * trazem de volta. Enquanto rola, um chip no topo diz a seção à vista. No
 * movimento reduzido, nada de transição.
 *
 * A lista marca a posição de cada item com `indexPosition(posição)` (no
 * `itemProps` da `List`, no `rowProps` da `DataTable`). Com `onJump`, a
 * lista carregada sob demanda traz a seção, e o kit a alinha quando chega;
 * com a `List` de rolagem nos dois sentidos (`onStartReached`), a parte de
 * antes entra acima sem tirar o item do lugar.
 *
 * @example
 * <ScrollIndex sections={[{ label: "A", offset: 0 }, { label: "B", offset: 14 }]}>
 *   <List label="Clientes" items={customers} render={toItem}
 *     itemProps={(_, { index }) => indexPosition(index)} />
 * </ScrollIndex>
 */
export function ScrollIndex(props: ScrollIndexProps) {
  const {
    sections,
    labels: labelsProp,
    onJump,
    label,
    layout = { mobile: "strip" },
    inset: insetProp,
    scrollRoot,
    hideDelay = 600,
    dragDelay = 140,
    children,
    className,
    classNames,
    slots,
    ...rest
  } = useKitDefaults("ScrollIndex", props);
  const { messages } = useKit();
  const { insets } = useShellGeometry();
  const inset = insetProp ?? insets.top;
  const shape =
    useResponsiveValue<ScrollIndexLayout>(layout, {
      fallback: "column",
      label: "ScrollIndex.layout",
    }) ?? "column";
  const labels = labelsProp ?? sections.map((section) => section.label);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const { position, scrolling, entered, wake } = useIndexPosition(
    root,
    { inset, hideDelay, scrollRoot },
    sections,
  );
  const align = useAlignPosition(root, inset, scrollRoot);
  const jump = (asked: string) => {
    const target = jumpTarget(labels, sections, asked);
    if (!target) return;
    onJump?.(target.label, target.offset);
    align(target.offset);
  };
  const drag = useRailDrag(labels, dragDelay, jump);
  const current = sectionAt(sections, position);
  const chip = drag.dragging ?? (scrolling ? current : undefined);
  const indexed = sections.length > 0;
  const strip = shape === "strip";
  const present = new Set(sections.map((section) => section.label));
  const railVisible = strip ? (entered && scrolling) || drag.dragging !== undefined : scrolling;
  return (
    <div
      {...rest}
      data-slot="scroll-index"
      className={cn(!strip && indexed && "grid grid-cols-[minmax(0,1fr)_auto] gap-3", className)}
    >
      <div
        ref={setRoot}
        data-slot="scroll-index-content"
        className={cn("min-w-0", strip && indexed && "pe-5", classNames?.content)}
        style={{ scrollMarginTop: inset }}
      >
        {indexed && (
          <div
            aria-hidden
            data-slot="scroll-index-chip-frame"
            className="pointer-events-none sticky z-30 flex h-0 justify-center"
            style={{ top: inset + 8 }}
          >
            <span
              data-slot="scroll-index-chip"
              data-visible={chip !== undefined || undefined}
              className={cn(
                "h-fit rounded-full bg-foreground/80 px-3.5 py-1 text-title text-background shadow-sm transition-opacity duration-(--duration-slow) motion-reduce:transition-none",
                chip === undefined ? "opacity-0" : "opacity-100",
                classNames?.chip,
              )}
            >
              {chip === undefined ? " " : renderSlot(slots?.chip, { label: chip }, () => chip)}
            </span>
          </div>
        )}
        {children}
      </div>
      {indexed && (
        <nav
          aria-label={label ?? messages.scrollIndex}
          data-slot="scroll-index-rail"
          data-layout={shape}
          data-visible={railVisible || undefined}
          data-dragging={drag.dragging !== undefined || undefined}
          // Na faixa do toque, longe do começo da lista, o lugar é dos
          // controles da página: a faixa só pega o toque depois de a lista entrar.
          inert={(strip && !entered) || undefined}
          {...(strip ? drag.handlers : {})}
          onPointerUp={
            strip
              ? () => {
                  wake();
                  drag.handlers.onPointerUp();
                }
              : undefined
          }
          className={cn(
            "flex flex-col transition-opacity duration-(--duration-slow) motion-reduce:transition-none",
            strip
              ? "fixed right-0.5 z-30 touch-none items-center py-1 select-none"
              : "sticky self-start focus-within:opacity-100 hover:opacity-100",
            railVisible ? "opacity-100" : "opacity-0",
            classNames?.rail,
          )}
          style={strip ? { top: inset + 16, bottom: insets.bottom + 16 } : { top: inset + 8 }}
        >
          {labels.map((text) => {
            const has = present.has(text);
            const active = (drag.dragging ?? current) === text;
            // Os rótulos ficam abaixo do menor degrau de texto (`caption`): 27
            // cabem na altura da tela do celular. Seguem a escala do kit.
            return (
              <button
                key={text}
                type="button"
                disabled={!has}
                aria-current={active ? "true" : undefined}
                data-slot="scroll-index-item"
                data-active={active || undefined}
                data-disabled={!has || undefined}
                onClick={() => jump(text)}
                className={cn(
                  "flex items-center justify-center rounded-full font-semibold text-muted-foreground tabular-nums transition-colors motion-reduce:transition-none disabled:text-muted-foreground/40",
                  strip
                    ? "min-h-0 w-5 flex-1 text-[length:calc(0.5625rem*var(--kit-scale))]"
                    : "h-5 min-w-7 px-1 text-[length:calc(0.6875rem*var(--kit-scale))] hover:bg-accent disabled:hover:bg-transparent",
                  active && "bg-primary text-primary-foreground hover:bg-primary",
                  classNames?.item,
                )}
              >
                {renderSlot(slots?.item, { label: text, present: has, active }, () => text)}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
