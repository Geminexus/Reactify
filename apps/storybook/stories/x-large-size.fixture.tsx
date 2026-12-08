// Decorator das stories que medem a UI no maior degrau de tamanho da pessoa
// (`x-large`). O tamanho é preferência da pessoa, não chave do `createKit`:
// o decorator grava `data-size` no `<html>`, como o script da primeira
// pintura, e devolve o valor anterior ao sair. Só para a bancada.
import type { Decorator } from "@storybook/react-vite";
import { useLayoutEffect } from "react";

function XLargeSize({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.getAttribute("data-size");
    root.setAttribute("data-size", "x-large");
    return () => {
      if (before === null) root.removeAttribute("data-size");
      else root.setAttribute("data-size", before);
    };
  }, []);
  return <>{children}</>;
}

export const withXLargeSize: Decorator = (Story) => (
  <XLargeSize>
    <Story />
  </XLargeSize>
);
