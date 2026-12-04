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
 * O equivalente de teclado é a linha focável: Tab chega nela, Enter abre (como
 * um link) e Espaço marca ou desmarca. Com seleção, cada linha é uma parada de
 * Tab a mais, antes da caixa (ou do radio) dela. `hintId` é o texto da tabela
 * que diz isso ao leitor de tela (`aria-describedby`, ver `RowClickHint`).
 */
export function rowInteractionProps({
  onOpen,
  onToggle,
  selecting,
  hintId,
}: {
  onOpen?: () => void;
  onToggle?: () => void;
  selecting: boolean;
  hintId?: string;
}) {
  if (!onOpen && !onToggle) return {};
  const onClick = selecting ? onToggle : onOpen;
  return {
    tabIndex: 0,
    "aria-describedby": hintId,
    onClick: (event: MouseEvent<HTMLTableRowElement>) => {
      const row = event.currentTarget;
      const target = event.target as Element;
      // No React o evento de um portal sobe pela árvore de componentes, não pelo DOM.
      if (!row.contains(target)) return;
      const control = target.closest(interactiveSelector);
      if (control && row.contains(control)) return;
      if (window.getSelection()?.toString()) return;
      onClick?.();
    },
    onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => {
      if (event.target !== event.currentTarget) return;
      const action = event.key === "Enter" ? onOpen : event.key === " " ? onToggle : undefined;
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
 * A pista das linhas focáveis, uma vez por tabela: "Enter abre" (com
 * `onItemClick`) e "Espaço seleciona." (com seleção). Cada linha a aponta por
 * `aria-describedby`. Fica `hidden` (fora da leitura corrida); a descrição lê
 * o texto mesmo assim.
 */
export function RowClickHint({ id, open, select }: { id: string; open: boolean; select: boolean }) {
  const { messages } = useKit();
  const parts = [open && messages.rowClickHint, select && messages.rowSelectHint];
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
  "w-10 px-3 align-middle @max-2xl:order-last @max-2xl:col-span-2 @max-2xl:p-0";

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
        className="@min-2xl:w-8 @min-2xl:px-0 @max-2xl:-ml-1.5 @max-2xl:min-h-11 @max-2xl:px-1.5"
      >
        <KitIcon
          name="expand"
          className={cn(
            "transition-transform duration-(--duration-fast) motion-reduce:transition-none",
            expanded && "rotate-180",
          )}
        />
        <span className="hidden @max-2xl:inline">{messages.rowDetailsShort}</span>
      </Button>
    </td>
  );
}

/**
 * O conteúdo expandido, numa linha logo abaixo da sua, na largura da tabela.
 * No cartão, continua o cartão de cima: sem o vão da lista, sem o fio entre
 * os dois e com os cantos de baixo.
 */
export function ExpandedRow({
  panelId,
  colSpan,
  children,
  className,
}: {
  panelId: string;
  colSpan: number;
  children: ReactNode;
  /** A parte `expanded` da `DataTable`, no painel (a célula na largura da tabela). */
  className?: string;
}) {
  return (
    <tr
      data-slot="data-table-expanded"
      // No cartão, a última linha também fecha com o fio de baixo (como no `RowCard`).
      className="border-b border-border last:border-b-0 @max-2xl:last:border-b @max-2xl:-mt-2 @max-2xl:block @max-2xl:rounded-b-xl @max-2xl:border @max-2xl:border-t-0 @max-2xl:bg-card"
    >
      <td
        id={panelId}
        colSpan={colSpan}
        className={cn("px-3 pt-1 pb-4 @max-2xl:block @max-2xl:pt-0", className)}
      >
        {children}
      </td>
    </tr>
  );
}
