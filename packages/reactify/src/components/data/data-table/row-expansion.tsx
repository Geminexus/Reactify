import type { KeyboardEvent, MouseEvent, ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import { cn } from "../../../lib/utils";

// Linha expansível e clique na linha da `DataTable`. Uso interno da tabela.

/**
 * O que, dentro da linha, tem ação própria: o clique nele não é clique na
 * linha. `data-row-click="ignore"` marca uma célula inteira (a da seleção, a
 * do expandir, a das ações), para o toque que erra a caixa por pouco não abrir
 * a linha.
 */
const interactiveSelector = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  "[contenteditable='true']",
  "[role='button']",
  "[role='checkbox']",
  "[role='link']",
  "[role='menuitem']",
  "[role='switch']",
  "[data-row-click='ignore']",
].join(", ");

/**
 * Props do `<tr>` que abre (`onOpen`, o `onItemClick`) ou marca (`onToggle`,
 * com seleção). O clique vale em qualquer ponto da linha (ou do cartão, no
 * celular) que não seja um controle; o evento que chega de um portal (o menu
 * de ações) também não conta, nem o clique que termina uma seleção de texto.
 * Com `selecting` (há linha marcada ou não há `onItemClick`, e
 * `selectOnRowClick` não é `false`), o clique marca ou desmarca; senão, abre
 * (sem `onOpen`, o clique não faz nada).
 *
 * O equivalente de teclado é a linha focável: as linhas da página são uma
 * parada de Tab só (a última focada; ver `useRowFocus`), as setas, Home e End
 * andam entre elas, Enter abre (como um link) e Espaço marca ou desmarca. A
 * caixa (ou o radio) fica fora do Tab: quem marca pelo teclado é a linha.
 * `hintId` é o texto da tabela que diz isso ao leitor de tela
 * (`aria-describedby`, ver `RowClickHint`).
 *
 * `onOpen` recebe o evento que abriu, para o link do item (`itemHref`) seguir
 * com as teclas de modificação (Ctrl ou ⌘ abrem em nova aba).
 */
export function rowInteractionProps({
  onOpen,
  onToggle,
  selecting,
  hintId,
  tabIndex = 0,
  onFocus,
  onNavigate,
  navigable = false,
}: {
  onOpen?: (event: MouseEvent | KeyboardEvent) => void;
  onToggle?: () => void;
  selecting: boolean;
  hintId?: string;
  /** A parada de Tab do foco itinerante (`useRowFocus`): `0` só na linha ativa. */
  tabIndex?: 0 | -1;
  /** Foco na linha (ou num controle dela): ela passa a ser a parada. */
  onFocus?: () => void;
  /** As setas, Home e End (`useRowFocus`). */
  onNavigate?: (event: KeyboardEvent<HTMLTableRowElement>) => void;
  /** Linha sem `onOpen` nem `onToggle` que ainda é focável (leva o menu de ações). */
  navigable?: boolean;
}) {
  if (!onOpen && !onToggle && !navigable) return {};
  const onClick = selecting ? () => onToggle?.() : onOpen;
  return {
    tabIndex,
    "aria-describedby": hintId,
    onFocus,
    onClick: (event: MouseEvent<HTMLTableRowElement>) => {
      const row = event.currentTarget;
      const target = event.target as Element;
      // No React o evento de um portal sobe pela árvore de componentes, não pelo DOM.
      if (!row.contains(target)) return;
      const control = target.closest(interactiveSelector);
      if (control && row.contains(control)) return;
      if (window.getSelection()?.toString()) return;
      onClick?.(event);
    },
    onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => {
      if (event.target !== event.currentTarget) return;
      onNavigate?.(event);
      if (event.defaultPrevented) return;
      const action =
        event.key === "Enter" && onOpen
          ? () => onOpen(event)
          : event.key === " "
            ? onToggle
            : undefined;
      if (!action) return;
      // O Espaço não rola a página; o Enter não envia formulário em volta.
      event.preventDefault();
      // Segurar a tecla repete o evento: alterna, ou abre, uma vez só.
      if (event.repeat) return;
      action();
    },
  };
}

/**
 * Segue o link do item (`itemHref`) desenhado na célula do nome
 * (`data-item-link`), com as teclas de modificação do evento que abriu: o
 * link continua real (nova aba com Ctrl ou ⌘, o destino à vista). O clique
 * dele sobe à linha, mas cai no próprio link e não abre de novo.
 */
export function followItemLink(row: Element, event: MouseEvent | KeyboardEvent) {
  const link = row.querySelector<HTMLElement>("[data-item-link] a[href]");
  link?.dispatchEvent(
    new window.MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      shiftKey: event.shiftKey,
      altKey: event.altKey,
    }),
  );
}

/**
 * A pista das linhas focáveis, uma vez por tabela: "Enter abre" (com
 * `onItemClick` ou `itemHref`), "Espaço seleciona." (com seleção) e as setas
 * para mudar de linha. Cada linha a aponta por `aria-describedby`. Fica
 * `hidden` (fora da leitura corrida); a descrição lê o texto mesmo assim. Com
 * `actions`, soma a pista do menu da linha (→).
 */
export function RowClickHint({
  id,
  open,
  select,
  actions = false,
}: {
  id: string;
  open: boolean;
  select: boolean;
  /** A linha leva menu de ações: a pista de que → chega a ele. */
  actions?: boolean;
}) {
  const { messages } = useKit();
  const parts = [
    open && messages.rowClickHint,
    select && messages.rowSelectHint,
    messages.rowNavigateHint,
    actions && messages.rowActionsHint,
  ];
  return (
    <span id={id} hidden>
      {parts.filter(Boolean).join(" ")}
    </span>
  );
}

/** Linha clicável: mão no cursor e anel de foco por dentro (a linha encosta nas vizinhas). */
export const clickableRowClass = "cursor-pointer focus-visible:focus-outline-inset";

/**
 * Lugar da célula de expandir (a real e a do esqueleto): na tabela larga, a
 * coluna estreita antes dos dados; no cartão, o pé, na largura toda.
 */
export const expandCellClass =
  "w-10 px-3 align-middle table-card:order-last table-card:col-span-2 table-card:p-0";

/**
 * Célula do botão de expandir. Na tabela larga, só o chevron, antes dos dados;
 * no cartão, desce para o pé do cartão na largura toda, com o rótulo à vista.
 */
export function ExpandCell({
  label,
  expanded,
  panelId,
  onToggle,
  className,
}: {
  /** Nome da linha, para o nome acessível do botão. */
  label: string;
  expanded: boolean;
  panelId: string;
  onToggle: () => void;
  /** Respiro vertical da densidade. */
  className: string;
}) {
  const { messages } = useKit();
  return (
    <td data-row-click="ignore" className={cn(expandCellClass, className)}>
      <Button
        variant="text"
        color="neutral"
        size="sm"
        aria-label={messages.rowDetails(label)}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={onToggle}
        // No cartão, o chevron alinha com o texto de cima e o fundo do hover
        // recua só metade do padding: não encosta no fio do cartão.
        className="w-8 px-0 table-card:-ms-1.5 table-card:min-h-11 table-card:w-auto table-card:px-1.5"
      >
        <KitIcon
          name="expand"
          className={cn(
            // Vira na duração base ao abrir e volta na rápida, com a curva de saída.
            "transition-transform duration-(--duration-fast) ease-(--ease-exit) motion-reduce:transition-none",
            expanded && "rotate-180 duration-(--duration-base) ease-(--ease-enter)",
          )}
        />
        <span className="hidden table-card:inline">{messages.rowDetailsShort}</span>
      </Button>
    </td>
  );
}

/**
 * O fio entre as linhas na tabela larga (`divider="line"`); a última fecha sem
 * fio. No cartão, cada um tem a própria borda (`cardRowClass`), com ou sem fio.
 */
export function rowDividerClass(divider: boolean): string {
  return divider ? "border-b border-border last:border-b-0 table-card:last:border-b" : "";
}

/**
 * O conteúdo expandido, numa linha logo abaixo da sua, na largura da tabela.
 * No cartão, continua o cartão de cima: sem o vão da lista, sem o fio entre
 * os dois e com os cantos de baixo.
 */
export function ExpandedRow({
  panelId,
  colSpan,
  divider,
  children,
  className,
}: {
  panelId: string;
  colSpan: number;
  /** O fio de baixo na tabela larga (`divider="line"` da `DataTable`). */
  divider: boolean;
  children: ReactNode;
  /** A parte `expanded` da `DataTable`, no painel (a célula na largura da tabela). */
  className?: string;
}) {
  return (
    <tr
      data-slot="data-table-expanded"
      // No cartão, a última linha também fecha com o fio de baixo (como no `RowCard`).
      className={cn(
        rowDividerClass(divider),
        "table-card:-mt-2 table-card:block table-card:rounded-b-xl table-card:border table-card:border-t-0 table-card:bg-card",
      )}
    >
      <td
        id={panelId}
        colSpan={colSpan}
        // O conteúdo entra com o fade da troca no lugar (4px de subida, duração
        // base); a altura de uma linha de tabela não se anima com confiança.
        className={cn("motion-fade-in px-3 pt-1 pb-4 table-card:block table-card:pt-0", className)}
      >
        {children}
      </td>
    </tr>
  );
}
