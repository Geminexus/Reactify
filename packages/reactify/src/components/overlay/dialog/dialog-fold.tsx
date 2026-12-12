import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";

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
 *
 * Grava antes da pintura (`useLayoutEffect`): ainda na entrada
 * (`data-starting-style`, que tira a altura das transições no `sheetClass`), o
 * sheet já nasce na altura da dobra. Gravada depois, ele abria na altura do
 * conteúdo inteiro e encolhia até a dobra enquanto subia.
 */
export function useSheetFold(
  popupRef: RefObject<HTMLElement | null>,
  fold: HTMLElement | null,
  maximized: boolean,
) {
  useLayoutEffect(() => {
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

/**
 * A altura do sheet compacto, para a alça decidir, maximizada, se a descida
 * fecha (abaixo dela) ou volta ao compacto. Com a dobra, é a altura até ela
 * (medida na hora, vale também maximizado); sem dobra, a última altura do
 * sheet compacto em repouso. Aberto já maximizado e sem dobra, o sheet nunca
 * foi compacto: vale metade da tela.
 */
export function useSheetCompactHeight(
  popup: HTMLElement | null,
  fold: HTMLElement | null,
  maximized: boolean,
) {
  // A medida é de um popup só: cada abertura monta outro, e a de antes não vale.
  const measured = useRef<{ popup: HTMLElement; height: number } | null>(null);
  useEffect(() => {
    if (!popup || maximized) return;
    const measure = () => {
      // A altura ao vivo do arrasto não é a do compacto.
      if (!popup.hasAttribute("data-sheet-dragging"))
        measured.current = { popup, height: popup.offsetHeight };
    };
    measure();
    return observeResize(popup, measure);
  }, [popup, maximized]);
  return useCallback(() => {
    const toFold = popup && fold ? heightToFold(popup, fold) : undefined;
    if (toFold !== undefined) return toFold;
    const last = measured.current;
    return last?.popup === popup && last.height > 0 ? last.height : window.innerHeight / 2;
  }, [popup, fold]);
}
