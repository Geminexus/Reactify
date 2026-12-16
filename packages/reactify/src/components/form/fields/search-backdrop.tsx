import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";

import { useAppShellBase } from "../../shell/app-shell/app-shell-context";
import { cn } from "../../../lib/utils";

/**
 * O fundo do `SearchField` com `backdrop="content"`: cobre a região do `main`
 * do `AppShell` em volta, a parte que se vê, por cima do conteúdo e abaixo das
 * barras. Entra na raiz da casca, na mesma área do grid do `main`: dentro dele
 * rolaria com a página. O toque nele é um clique fora, que fecha o painel sem
 * acionar o que está por baixo.
 *
 * Fora de uma casca, ou com o campo dentro do próprio conteúdo (que ficaria
 * coberto), não desenha nada.
 *
 * @internal
 */
export function SearchBackdrop({
  open,
  inputRef,
  className,
}: {
  open: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  className?: string;
}) {
  const shell = useAppShellBase();
  const mainRef = shell?.mainRef;
  const [host, setHost] = useState<HTMLElement | null>(null);
  // Depois da montagem: o `main` vem depois da barra, e a ref dele também.
  useEffect(() => {
    const main = mainRef?.current;
    setHost(main && !main.contains(inputRef.current) ? main.parentElement : null);
  }, [mainRef, inputRef]);
  if (!host) return null;
  return createPortal(
    <div
      aria-hidden
      data-slot="search-field-backdrop"
      data-open={open ? "" : undefined}
      // O clique sobe pelo React até a moldura do campo, que devolveria o foco a ele.
      onClick={(event) => event.stopPropagation()}
      className={cn(
        "invisible z-10 bg-black/10 opacity-0 transition-[opacity,visibility] duration-(--duration-base) ease-enter [grid-area:main] supports-backdrop-filter:backdrop-blur-xs data-open:visible data-open:opacity-100",
        // O `main` do `inset` é um painel com respiro e raio próprios.
        shell?.variant === "inset" && "m-1 rounded-xl",
        className,
      )}
    />,
    host,
  );
}
