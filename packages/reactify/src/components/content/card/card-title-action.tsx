import type { ReactNode } from "react";

import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/*
 * O título que age do `Card`: o link (`href`) ou o botão (`onClick`) que se
 * estica sobre o cartão, e os avisos do uso que não o desenha.
 */

// Uso que não desenha o que a prop pede.
const cardWarnings = {
  hrefWithoutTitle:
    "Card: `href` sem `title` não desenha o link (ele fica no título e é nomeado por ele). Passe o `title`.",
  clickWithoutTitle:
    "Card: `onClick` sem `title` não desenha o botão do cartão (ele fica no título e é nomeado por ele). Passe o `title`.",
  hrefAndClick:
    "Card: `href` e `onClick` juntos; vale o `href` e o `onClick` é ignorado. Escolha um dos dois.",
} as const;

// O uso que não desenha o que a prop pede avisa, um aviso por caso.
export function warnCardMisuse(href: string | undefined, onClick: unknown, hasTitle: boolean) {
  const misuse =
    href !== undefined && !hasTitle
      ? "hrefWithoutTitle"
      : onClick !== undefined && !hasTitle
        ? "clickWithoutTitle"
        : href !== undefined && onClick !== undefined
          ? "hrefAndClick"
          : null;
  if (misuse) warnOnce(cardWarnings[misuse]);
}

// O link (`href`, que vence) ou o botão (`onClick`) do título. O `after` o
// estica sobre o cartão; o foco desenha o anel na raiz. Sem superfície
// (`plain`), o hover sublinha o título.
export function CardTitleAction({
  href,
  onClick,
  framed,
  children,
}: {
  href: string | undefined;
  onClick: (() => void) | undefined;
  framed: boolean;
  children: ReactNode;
}) {
  const { linkRenderer: renderLink } = useKit();
  const stretched = cn(
    "outline-none after:absolute after:inset-0",
    !framed && "underline-offset-4 hover:underline",
  );
  if (href !== undefined) {
    return renderLink(href, children, { "data-slot": "card-link", className: stretched });
  }
  return (
    <button
      type="button"
      data-slot="card-button"
      onClick={onClick}
      className={cn(stretched, "cursor-pointer [text-align:inherit]")}
    >
      {children}
    </button>
  );
}
