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
    // A raiz (o popup), o fundo (a parte `backdrop`) e o portal levam o
    // `data-slot` do primitivo, que outras peças e testes leem; o público é o
    // `className` e o `classNames.backdrop`.
    "dialog-content",
    "dialog-overlay",
    "dialog-portal",
  ],
  internalAttrs: [
    // Marcas do Base UI no popup, no fundo e no portal (foco, inércia, dono da árvore).
    "data-base-ui-focusable",
    "data-rootownerid",
    "data-base-ui-inert",
    "data-base-ui-portal",
    "data-base-ui-focus-guard",
    "data-type",
    // O X (a parte `close`) é um `Button`: são os estados dele, na guarda dele.
    "data-variant",
    "data-color",
  ],
  // O X e as ações são `Button`; o sheet é o primitivo da gaveta (`drawer-*`).
  subpieceSlots: ["button", "drawer"],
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
