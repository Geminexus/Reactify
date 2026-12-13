import { useLayoutEffect, useRef, type RefObject } from "react";

import { useSwipeGesture } from "../../../lib/use-swipe-gesture";
import type { DrawerLocation } from "./drawer";

// Interno: não sai pela raiz do pacote.

/** Distância padrão (px) da borda da tela em que o gesto de abrir não começa: lá nasce o "voltar" do sistema. */
export const SWIPE_EDGE_OFFSET = 24;

// Algum painel de sobreposição aberto na página (outra drawer, diálogo):
// arrastar não abre a drawer por baixo dele.
function overlayOpen(): boolean {
  return document.querySelector("[data-slot=drawer][data-mode=temporary], [role=dialog]") !== null;
}

export interface DrawerSwipeOptions {
  /** Arrastar na tela abre a drawer (`swipeToOpen`). */
  enabled: boolean;
  /** Arrastar o painel aberto para o lado de onde veio fecha a drawer (toda temporária). */
  closable: boolean;
  location: DrawerLocation;
  open: boolean;
  /** Outra drawer do shell está aberta: o gesto de abrir não escuta nada. */
  otherOpen?: boolean;
  setOpen: (open: boolean) => void;
  /** O painel da temporária (montado ao abrir), que segue o dedo. */
  panel: HTMLElement | null;
  /** A área que rola do shell, que ganha o `touch-action` junto do documento. */
  scroller?: RefObject<HTMLElement | null>;
  edgeOffset?: number;
}

/**
 * Os gestos da drawer temporária, sobre o motor `useSwipeGesture`:
 * - **Abrir**, com ela e as outras fechadas: arrastar na tela, longe da borda
 *   (`edgeOffset`), da esquerda para a direita abre a `start`; da direita
 *   para a esquerda, a `end`. Aberta qualquer drawer, nenhum `pointerdown` da
 *   tela é ouvido: o toque no fundo é só de quem fecha.
 * - **Fechar**, com ela aberta (pelo gesto ou pelo botão): arrastar o painel
 *   para o lado de onde veio.
 * O painel segue o dedo por `translate`, sem render; ao soltar, fica ou
 * sai conforme a distância (40% da largura) ou a velocidade. Com movimento
 * reduzido, só decide ao soltar.
 */
export function useDrawerSwipe(options: DrawerSwipeOptions) {
  const {
    enabled,
    closable,
    location,
    open,
    otherOpen = false,
    setOpen,
    panel,
    scroller,
    edgeOffset = SWIPE_EDGE_OFFSET,
  } = options;
  // A `start` (o `side` do sheet é físico: a esquerda) se esconde para a esquerda.
  const hiddenSign = location === "start" ? -1 : 1;
  // O painel e o movimento reduzido mais recentes, lidos nos retornos do motor.
  const panelRef = useRef(panel);
  useLayoutEffect(() => {
    panelRef.current = panel;
  });
  const reduced = useRef(false);

  const width = () => panelRef.current?.offsetWidth || window.innerWidth * 0.75;
  // `shown` é quanto do painel aparece (px); `null` devolve o painel ao CSS.
  const place = (shown: number | null) => {
    const node = panelRef.current;
    if (!node) return;
    if (shown === null) {
      node.style.translate = "";
      node.style.transition = "";
      return;
    }
    const hidden = Math.max(0, width() - Math.min(shown, width()));
    node.style.translate = `${hiddenSign * hidden}px 0`;
    node.style.transition = "none";
  };
  // Sai pela transição do sheet a partir de onde o dedo deixou.
  const slideOut = () => {
    const node = panelRef.current;
    if (node) {
      node.style.transition = "";
      node.style.translate = `${hiddenSign * 100}% 0`;
    }
    setOpen(false);
  };

  useSwipeGesture({
    direction: location === "start" ? "right" : "left",
    enabled: enabled && !open && !otherOpen,
    edgeOffset,
    size: width,
    touchActionOn: () => [scroller?.current],
    shouldStart: () => !overlayOpen(),
    onStart: ({ reducedMotion }) => {
      reduced.current = reducedMotion;
      // O painel monta já fora da tela e passa a seguir o dedo.
      if (!reducedMotion) setOpen(true);
    },
    onMove: ({ offset }) => place(offset),
    onEnd: ({ commit }) => {
      if (reduced.current) {
        if (commit) setOpen(true);
      } else if (commit) place(null);
      else slideOut();
    },
  });

  useSwipeGesture({
    target: panel,
    direction: location === "start" ? "left" : "right",
    enabled: closable && open,
    size: width,
    // O rolador do painel corta a herança do `touch-action`.
    touchActionOn: () => [panel?.querySelector<HTMLElement>("[data-slot=drawer-content]")],
    onStart: ({ reducedMotion }) => {
      reduced.current = reducedMotion;
    },
    onMove: ({ offset }) => place(width() - offset),
    onEnd: ({ commit }) => {
      if (commit) slideOut();
      else if (!reduced.current) place(null);
    },
  });
}
