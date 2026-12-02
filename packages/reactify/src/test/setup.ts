import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Primitivos do Base UI (Slider, ScrollArea) usam APIs do navegador
// que o jsdom não implementa. Stubs mínimos para os testes.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// O jsdom não implementa a captura de ponteiro (alça do sheet do Dialog).
if (typeof Element.prototype.setPointerCapture !== "function") {
  Element.prototype.setPointerCapture = () => {};
}

// O jsdom não implementa `checkVisibility` (foco inicial do Dialog pela lib
// `tabbable`). Stub mínimo: visível se nenhum ancestral está em `display: none`.
if (typeof Element.prototype.checkVisibility !== "function") {
  Element.prototype.checkVisibility = function checkVisibility(this: Element) {
    let node: Element | null = this as Element;
    while (node) {
      if (getComputedStyle(node).display === "none") return false;
      node = node.parentElement;
    }
    return true;
  };
}

// O jsdom não carrega o tokens.css, e a lib `motion` lê as durações e curvas
// dele (`foundations/motion.ts` falha sem elas). Os tokens entram como no
// movimento reduzido: durações zeradas, então nenhum teste espera animação.
// Folha de estilo (e não `style` no `:root`) para um teste que limpa o
// atributo `style` não apagar os tokens.
const motionTokens = document.createElement("style");
motionTokens.dataset.testMotionTokens = "";
motionTokens.textContent = `:root {
  --duration-press: 0ms;
  --duration-fast: 0ms;
  --duration-base: 0ms;
  --duration-slow: 0ms;
  --ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-exit: cubic-bezier(0.32, 0, 0.67, 0);
}`;
document.head.append(motionTokens);

// Desmonta o que cada teste renderizou, para um não vazar no seguinte.
afterEach(() => {
  cleanup();
});
