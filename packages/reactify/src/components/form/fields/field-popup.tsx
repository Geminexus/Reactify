import {
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { tabbable } from "tabbable";

import type { FieldPopupContent, FieldPopupControls } from "../field-types";
import type { ClassNames } from "../../../lib/customization";
import { ComboboxContent, ComboboxEmpty } from "../../../primitives/combobox";
import { cn } from "../../../lib/utils";

/** As partes do painel que todo campo com sugestões tem (`popup`, `popupHeader`, `popupFooter`, `empty`). */
export type FieldPopupPart = "popup" | "popupHeader" | "popupFooter" | "empty";

export interface FieldPopupProps {
  /** O `data-slot` da raiz do campo: as partes viram `${slot}-popup`, `${slot}-popup-header`… */
  slot: string;
  /** A moldura do campo (`FieldBox`): o painel se ancora no grupo inteiro e tem a largura dele. */
  anchor: RefObject<HTMLElement | null>;
  /** O input do campo: o Tab sai dele para o cabeçalho e o rodapé, e o foco volta a ele ao fechar. */
  inputRef: RefObject<HTMLInputElement | null>;
  header?: FieldPopupContent;
  footer?: FieldPopupContent;
  /**
   * O que o conteúdo em função recebe; o campo monta (o `clear` difere entre
   * os campos). O `close` do campo só fecha: o painel soma a volta do foco ao
   * input no `close` que entrega ao conteúdo e usa o `close` puro no Tab que
   * sai da última ação.
   */
  controls: FieldPopupControls;
  /**
   * Chamado quando o painel, ao fechar com o foco nele, devolve o foco ao
   * input: logo antes do foco, que chega na mesma volta de microtarefas.
   */
  onReturnFocus?: () => void;
  /** O texto do painel sem itens (o `ComboboxEmpty`). */
  empty?: ReactNode;
  classNames?: ClassNames<FieldPopupPart>;
  /** A lista (o `ComboboxList` com os itens). */
  children: ReactNode;
}

/** Conteúdo em nó ou em função, resolvido com os controles do campo. */
export function resolveContent(
  content: FieldPopupContent | undefined,
  controls: FieldPopupControls,
): ReactNode {
  return typeof content === "function" ? content(controls) : content;
}

/**
 * Os controles que o conteúdo em função recebe: o `close` do campo só fecha;
 * aqui ele também devolve o foco ao input, mesmo quando o clique não focou o
 * botão (Safari), sem depender do `finalFocus`. `onReturnFocus` marca a volta
 * antes do foco, para o `openOnFocus` não reabrir o painel.
 */
export function contentControlsOf(
  controls: FieldPopupControls,
  onReturnFocus?: () => void,
): FieldPopupControls {
  return {
    ...controls,
    close: () => {
      controls.close();
      onReturnFocus?.();
      controls.focusInput();
    },
  };
}

/** Os elementos do painel que recebem foco com Tab, na ordem da página. */
function popupTabbables(popup: HTMLElement): HTMLElement[] {
  return tabbable(popup, { displayCheck: "full-native" }) as HTMLElement[];
}

/** Conteúdo que desenha algo: `null`, `undefined`, booleano e `""` não abrem a faixa. */
export function hasContent(node: ReactNode): boolean {
  return node != null && typeof node !== "boolean" && node !== "";
}

/**
 * O próximo elemento que recebe foco com Tab depois do `input`, sem contar o
 * painel (que está num portal, no fim do `body`) nem as guardas de foco do
 * Base UI. A busca fica no contêiner de foco do campo: o diálogo modal em
 * volta, se houver (onde o Tab dá a volta, como na trava do diálogo), senão
 * o `body`. O diálogo não modal (`aria-modal="false"` ou o `Popover` do kit,
 * pela peça `popover` ou pelo primitivo `popover-content`)
 * não prende o foco: a busca segue pela página. O `aria-modal="true"` não
 * serve de sinal único: o `Dialog` do Base UI não o põe.
 */
function nextTabbableAfter(input: HTMLElement, popup: HTMLElement): HTMLElement | undefined {
  const around = input.closest<HTMLElement>('[role="dialog"], [role="alertdialog"]');
  const dialog =
    around &&
    around.getAttribute("aria-modal") !== "false" &&
    !around.matches('[data-slot="popover"], [data-slot="popover-content"]')
      ? around
      : null;
  const container = dialog ?? input.ownerDocument.body;
  // Na ordem do documento: a do `tabbable` não é garantida aqui (no jsdom, o
  // input do combobox vinha antes dos botões que o precedem). O `tabindex`
  // positivo (antipadrão) é ignorado de propósito: vale a ordem do documento.
  const list = (
    tabbable(container, { displayCheck: "full-native" }).filter(
      (element) => !popup.contains(element) && !element.hasAttribute("data-base-ui-focus-guard"),
    ) as HTMLElement[]
  ).sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const index = list.indexOf(input);
  if (index === -1) return undefined;
  return list[index + 1] ?? (dialog ? list[0] : undefined);
}

/**
 * Ordem do Tab entre o campo e o painel. O painel mora num portal, no fim do
 * `body`, e o Base UI não o põe na ordem do Tab (o combobox digitável não
 * prende o foco): sem isto, o Tab sai do campo para o próximo da página e o
 * cabeçalho e o rodapé ficam fora do teclado. Aqui o Tab do input vai à
 * primeira ação do painel; Shift+Tab na primeira volta ao input; Tab na
 * última fecha o painel e segue para o próximo da página depois do campo.
 * Sem ação no painel, o Tab segue como sempre.
 */
function useTabIntoPopup(
  inputRef: RefObject<HTMLInputElement | null>,
  popupRef: RefObject<HTMLDivElement | null>,
  close: () => void,
) {
  // Sem lista de dependências: o efeito acompanha a troca do elemento input.
  // O ouvinte fica no documento, na subida, para correr depois do
  // `onKeyDown` do app (o React escuta na raiz): o Tab já tratado fica.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // `composedPath()[0]`: o alvo real, mesmo com o input num shadow DOM
      // (no documento, o `target` chega trocado pelo host).
      const target = event.composedPath()[0] ?? event.target;
      if (target !== input || event.defaultPrevented || event.isComposing) return;
      if (event.key !== "Tab" || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      const popup = popupRef.current;
      // Só com o painel aberto (o que está saindo, na animação, não conta).
      if (!popup?.isConnected || !popup.hasAttribute("data-open")) return;
      const first = popupTabbables(popup)[0];
      if (!first) return;
      event.preventDefault();
      first.focus();
    };
    const doc = input.ownerDocument;
    doc.addEventListener("keydown", onKeyDown);
    return () => doc.removeEventListener("keydown", onKeyDown);
  });

  /** O Tab dentro do painel: as pontas voltam ao input ou seguem a página. */
  return (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const popup = popupRef.current;
    const input = inputRef.current;
    if (event.key !== "Tab" || event.defaultPrevented || !popup || !input) return;
    const list = popupTabbables(popup);
    const target = event.target as HTMLElement;
    if (event.shiftKey && target === list[0]) {
      event.preventDefault();
      input.focus();
    } else if (!event.shiftKey && target === list[list.length - 1]) {
      const next = nextTabbableAfter(input, popup);
      // O foco que sai do painel (portal) não o fecha no Base UI: fecha aqui,
      // sem devolver o foco ao input.
      close();
      if (!next) return;
      event.preventDefault();
      next.focus();
    }
  };
}

/**
 * O painel de sugestões dos campos com busca (`autocomplete` e `search`),
 * sobre o `ComboboxContent` do primitivo: ancorado na moldura inteira (com o
 * ícone e o Limpar) e com a largura dela; em coluna, o cabeçalho fixo, a
 * lista (que rola), o texto do vazio e o rodapé fixo.
 *
 * O cabeçalho e o rodapé ficam fora da lista (o texto deles não é lido ao
 * andar pelas setas) e entram na ordem do Tab logo depois do input. Fechar o
 * painel com o foco neles (Esc, `close`) devolve o foco ao input; fechar com
 * o foco em outro lugar (clique fora) não o puxa de volta.
 *
 * Interno: o campo dono passa a âncora, o input, os controles e a lista.
 *
 * @internal
 */
export function FieldPopup({
  slot,
  anchor,
  inputRef,
  header,
  footer,
  controls,
  onReturnFocus,
  empty,
  classNames,
  children,
}: FieldPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  // O foco está no painel (cabeçalho ou rodapé): ao fechar, ele volta ao input.
  const focusInside = useRef(false);
  const onPopupKeyDown = useTabIntoPopup(inputRef, popupRef, controls.close);
  const contentControls = contentControlsOf(controls, onReturnFocus);
  const top = header === undefined ? undefined : resolveContent(header, contentControls);
  const bottom = footer === undefined ? undefined : resolveContent(footer, contentControls);
  return (
    <ComboboxContent
      ref={popupRef}
      anchor={anchor}
      data-slot={`${slot}-popup`}
      finalFocus={() => {
        if (!focusInside.current) return false;
        onReturnFocus?.();
        return inputRef.current;
      }}
      onFocus={() => {
        focusInside.current = true;
      }}
      onBlur={(event) => {
        focusInside.current = !!popupRef.current?.contains(event.relatedTarget as Node | null);
      }}
      onKeyDown={onPopupKeyDown}
      // A lista encolhe (e rola) entre o cabeçalho e o rodapé fixos.
      className={cn("flex flex-col *:data-[slot=combobox-list]:min-h-0", classNames?.popup)}
    >
      {hasContent(top) && (
        <div
          data-slot={`${slot}-popup-header`}
          className={cn(
            "flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-2 py-1.5 text-ui",
            classNames?.popupHeader,
          )}
        >
          {top}
        </div>
      )}
      <ComboboxEmpty data-slot={`${slot}-empty`} className={classNames?.empty}>
        {empty}
      </ComboboxEmpty>
      {children}
      {hasContent(bottom) && (
        <div
          data-slot={`${slot}-popup-footer`}
          className={cn(
            "flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-2 py-1.5 text-ui",
            classNames?.popupFooter,
          )}
        >
          {bottom}
        </div>
      )}
    </ComboboxContent>
  );
}
