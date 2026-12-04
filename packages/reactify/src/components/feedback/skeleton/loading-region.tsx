import type { ComponentProps } from "react";

import { useKit } from "../../../lib/kit-provider";

/**
 * Região viva que anuncia o carregamento uma vez. Com `hideContent` (padrão),
 * as formas dentro dela não têm nome e ficam fora do leitor de tela; sem ele,
 * o conteúdo (uma tabela de esqueleto, por exemplo) segue legível. Um
 * `aria-label` próprio troca o nome padrão; o indefinido não o apaga. O papel
 * `status` fica por último: sem ele a região não anuncia. Interno.
 */
export function LoadingRegion({
  children,
  hideContent = true,
  ...props
}: ComponentProps<"div"> & { hideContent?: boolean }) {
  const { messages } = useKit();
  return (
    <div {...props} aria-label={props["aria-label"] ?? messages.loading} role="status">
      {hideContent ? <div aria-hidden>{children}</div> : children}
    </div>
  );
}
