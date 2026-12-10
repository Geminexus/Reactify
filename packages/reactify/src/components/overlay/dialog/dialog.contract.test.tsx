import type { ReactElement, RefObject } from "react";
import { vi } from "vitest";

import { matchesWidth } from "../../../test/match-media";
import { describePieceContract } from "../../../test/piece-contract";
import { Button } from "../../actions/button/button";
import { Dialog, dialogParts, dialogStates } from "./dialog";

/** A largura da tela no `matchMedia` simulado: o Dialog decide caixa ou sheet ao abrir. */
function atWidth(width: number) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matchesWidth(query, width),
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

/** A fixture na largura dada: o `matchMedia` muda antes do render. */
function onScreen(width: number, make: () => ReactElement) {
  return () => {
    atWidth(width);
    return make();
  };
}

const content = {
  title: "Editar pedido",
  description: "Os itens já faturados não mudam.",
  children: <input aria-label="Observação" />,
  actions: <Button>Salvar pedido</Button>,
};

describePieceContract({
  name: "Dialog",
  slot: "dialog",
  parts: dialogParts,
  states: dialogStates,
  internalSlots: [
    // A moldura do `<form>` do `onSubmit` (sem caixa própria, `contents`).
    "dialog-form",
    // R10: o fundo e o portal do primitivo `legacy` do diálogo; o fundo é a
    // parte `backdrop`, alcançada pelo `classNames.backdrop`.
    "dialog-overlay",
    "dialog-portal",
    // As molduras do primitivo da gaveta no sheet, entre a raiz e as partes.
    "drawer-viewport",
    "drawer-content",
  ],
  internalAttrs: [
    // Marcas do Base UI no popup, no fundo e no portal (foco, inércia, dono da árvore).
    "data-base-ui-focusable",
    "data-rootownerid",
    "data-base-ui-inert",
    "data-base-ui-portal",
    "data-base-ui-focus-guard",
    "data-type",
    // O eixo e a direção do gesto, que o primitivo da gaveta marca no sheet.
    "data-swipe-axis",
    "data-swipe-direction",
    // O X (a parte `close`) é um `Button`: são os estados dele, na guarda dele.
    "data-variant",
    "data-color",
  ],
  // As ações e o X são `Button`, com guarda própria.
  subpieceSlots: ["button"],
  // O popup em portal é a raiz (ref, className e eventos chegam nele).
  root: () => document.querySelector<HTMLElement>('[data-testid="piece-contract-probe"]')!,
  render: (probe) => {
    atWidth(1280);
    return (
      <Dialog
        {...probe}
        // A sonda tipa a `ref` como `HTMLElement`; o popup é uma `div`.
        ref={probe.ref as RefObject<HTMLDivElement | null>}
        defaultOpen
        fullscreen
        onSubmit={() => {}}
        {...content}
      />
    );
  },
  extra: [
    // A caixa centrada, sem tela cheia nem formulário.
    onScreen(1280, () => <Dialog defaultOpen {...content} />),
    // O bottom sheet do celular, com a alça.
    onScreen(390, () => <Dialog defaultOpen {...content} />),
  ],
});
