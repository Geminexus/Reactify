import type { ReactElement, ReactNode } from "react";

import { cn, Page, useResponsiveValue } from "@geminexus/reactify";

export interface AppPageProps {
  /** Rótulo em caixa alta: acima do título no desktop, ao lado dele no celular. */
  label: string;
  title: string;
  /** Uma frase sobre a página. No celular, só com `mobileDescription`. */
  description?: ReactNode;
  /** Mostra a descrição também no celular, abaixo do título. */
  mobileDescription?: boolean;
  /** Mostra o rótulo no celular. Padrão `true`; `false` deixa só o título. */
  mobileLabel?: boolean;
  /**
   * No celular, troca os dois: o rótulo vira o título grande e o título vira o
   * rótulo pequeno (o Início: "Início" grande e a saudação ao lado).
   */
  swapOnMobile?: boolean;
  /** Ação à direita do título, só no celular (o seletor do sistema, por exemplo). */
  mobileAction?: ReactNode;
  children?: ReactNode;
}

/**
 * A página padrão do app, sobre o `Page` do kit. Desktop: rótulo, título em
 * cartaz e descrição sobre o degradê da marca, que esfuma de cima para baixo.
 * Celular: sem fundo, título menor com o rótulo ao lado, a descrição só quando
 * pedida e a ação opcional à direita.
 */
export function AppPage({
  label,
  title,
  description,
  mobileDescription = false,
  mobileLabel = true,
  swapOnMobile = false,
  mobileAction,
  children,
}: AppPageProps): ReactElement {
  // A troca depende da árvore (o texto do `h1`): pelo breakpoint do kit.
  const mobile = useResponsiveValue({ mobile: true }, { fallback: false });
  const [shownLabel, shownTitle] = swapOnMobile && mobile ? [title, label] : [label, title];
  return (
    <Page
      title={title}
      description={description}
      divider="none"
      // O degradê vai de borda a borda: o cabeçalho sangra sobre o respiro da
      // `Page` (7 em cima, 8 dos lados) e o repõe por dentro.
      classNames={{
        header:
          "md:-mx-8 md:-mt-7 md:bg-linear-to-b md:from-primary/45 md:to-transparent md:px-8 md:pt-7 md:pb-6",
      }}
      slots={{
        header: (
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-2 max-md:gap-1">
              {/* Desktop: rótulo acima do título; celular: na mesma linha, depois dele. */}
              <div className="flex min-w-0 flex-col gap-2 max-md:flex-row-reverse max-md:items-baseline max-md:justify-end max-md:gap-2.5">
                <span
                  className={cn(
                    "shrink-0 text-label text-foreground/85",
                    !mobileLabel && "max-md:hidden",
                  )}
                >
                  {shownLabel}
                </span>
                <h1 className="min-w-0 truncate text-display">{shownTitle}</h1>
              </div>
              {description !== undefined && (
                <p
                  className={cn(
                    "text-body text-foreground/85 max-md:text-ui max-md:text-muted-foreground",
                    !mobileDescription && "max-md:hidden",
                  )}
                >
                  {description}
                </p>
              )}
            </div>
            {mobileAction !== undefined && <div className="shrink-0 md:hidden">{mobileAction}</div>}
          </div>
        ),
      }}
    >
      {children}
    </Page>
  );
}
