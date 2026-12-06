import { useState, type KeyboardEvent } from "react";

// O foco itinerante das linhas da `DataTable`. Uso interno da tabela.

/** Atributo do `<tr>` com o id da linha: é por ele que as setas acham a vizinha. */
export const rowIdAttribute = "data-row-id";

/** Atributo do gatilho do menu de ações da linha: o → na linha leva o foco até ele. */
export const rowActionsAttribute = "data-row-actions";

/**
 * As linhas focáveis da página como uma parada de Tab só: a parada é a
 * última linha focada que ainda está na página (senão, a primeira), e ↑ ↓
 * Home End movem o foco entre elas. `rowIds` são só as linhas focáveis, na
 * ordem da tela; cada `<tr>` leva o id em `data-row-id`.
 */
export function useRowFocus(rowIds: readonly string[]) {
  const [last, setLast] = useState<string>();
  const active = last !== undefined && rowIds.includes(last) ? last : rowIds[0];

  const tabIndexOf = (id: string): 0 | -1 => (id === active ? 0 : -1);

  const onRowFocus = (id: string) => {
    if (rowIds.includes(id)) setLast(id);
  };

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, id: string) => {
    // Só a tecla na própria linha: dentro de um campo ou menu, as setas são dele.
    if (event.target !== event.currentTarget) return;
    const index = rowIds.indexOf(id);
    if (index === -1) return;
    if (event.key === "ArrowRight") {
      // O gatilho do menu fica fora do Tab: a seta para a direita leva até ele.
      const trigger = event.currentTarget.querySelector<HTMLElement>(`[${rowActionsAttribute}]`);
      if (!trigger) return;
      event.preventDefault();
      trigger.focus();
      return;
    }
    const target =
      event.key === "ArrowDown"
        ? rowIds[Math.min(index + 1, rowIds.length - 1)]
        : event.key === "ArrowUp"
          ? rowIds[Math.max(index - 1, 0)]
          : event.key === "Home"
            ? rowIds[0]
            : event.key === "End"
              ? rowIds[rowIds.length - 1]
              : undefined;
    if (target === undefined) return;
    // A seta não rola a página.
    event.preventDefault();
    const body = event.currentTarget.parentElement;
    const element = Array.from(
      body?.querySelectorAll<HTMLElement>(`[${rowIdAttribute}]`) ?? [],
    ).find((candidate) => candidate.getAttribute(rowIdAttribute) === target);
    if (!element) return;
    setLast(target);
    element.focus();
  };

  return { tabIndexOf, onRowKeyDown, onRowFocus };
}
