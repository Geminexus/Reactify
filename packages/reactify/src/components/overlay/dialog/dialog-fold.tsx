import { createContext, useContext, useEffect, type RefObject } from "react";

import { observeResize } from "../../../lib/resize-store";

/** Quem guarda o marcador: o sheet, que mede até ele. Fora do sheet, ninguém. */
export const DialogFoldContext = createContext<((element: HTMLElement | null) => void) | null>(
  null,
);

/**
 * A dobra do sheet do celular: o marcador, sem altura, que diz até onde o
 * sheet abre. Na altura do conteúdo, o sheet para logo abaixo dele (com o
 * respiro do corpo); o resto fica embaixo, montado (consultas e esqueletos já
 * carregando), e aparece ao arrastar a alça, maximizar ou rolar o corpo. Fora
 * do sheet (caixa, desktop) não faz nada.
 *
 * @example
 * <Dialog title="Pedido 1042">
 *   <Resumo />
 *   <DialogFold />
 *   <Historico />
 * </Dialog>
 */
export function DialogFold() {
  const register = useContext(DialogFoldContext);
  if (!register) return null;
  return <div data-slot="dialog-fold" aria-hidden ref={register} />;
}

// A altura do sheet até a dobra: do topo do popup ao marcador (desfeita a
// rolagem do corpo) mais o respiro de baixo do corpo.
function heightToFold(popup: HTMLElement, fold: HTMLElement): number | undefined {
  const body = popup.querySelector<HTMLElement>('[data-slot="dialog-body"]');
  if (!body) return undefined;
  const top = fold.getBoundingClientRect().top - popup.getBoundingClientRect().top;
  const padding = parseFloat(getComputedStyle(body).paddingBottom) || 0;
  return Math.ceil(top + body.scrollTop + padding);
}

/**
 * Com a dobra montada e o sheet na altura do conteúdo, grava em
 * `--drawer-height` a altura até ela, e a segue quando o conteúdo muda. O
 * arrasto da alça (estilo ao vivo) e o maximizado (classe) vencem essa
 * altura; sem dobra ou maximizado, ela sai.
 */
export function useSheetFold(
  popupRef: RefObject<HTMLElement | null>,
  fold: HTMLElement | null,
  maximized: boolean,
) {
  useEffect(() => {
    const popup = popupRef.current;
    if (!popup) return;
    if (!fold || maximized) {
      popup.style.removeProperty("--drawer-height");
      return;
    }
    const apply = () => {
      const height = heightToFold(popup, fold);
      if (height !== undefined) popup.style.setProperty("--drawer-height", `${height}px`);
    };
    apply();
    const body = popup.querySelector('[data-slot="dialog-body"]');
    const content = body?.firstElementChild ?? body;
    const stop = content ? observeResize(content, apply) : () => undefined;
    return () => {
      stop();
      popup.style.removeProperty("--drawer-height");
    };
  }, [popupRef, fold, maximized]);
}
