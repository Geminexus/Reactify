import type { ReactNode } from "react";

import { cn } from "../../../lib/utils";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { InsideCardContext } from "./card-context";
import { densityClass, surfaceProps, type KitDensity } from "../../../foundations/vocabulary";

export type CardVariant = "outlined" | "flat" | "tonal";

export interface CardProps {
  /**
   * Superfície. `outlined` (padrão): folha com fio. `flat`: folha sem fio,
   * sobre fundo que já a destaca. `tonal`: fundo de papel batido, sem fio.
   */
  variant?: CardVariant;
  /**
   * Espaçamento interno (escala de bloco). Sem a prop nem padrão (`KitDefaults`), segue o `data-density`
   * do ancestral (`default` sem nenhum).
   */
  density?: KitDensity;
  /** Título do cartão. Para um título de seção, passe o próprio heading. */
  title?: ReactNode;
  /** Linha de apoio sob o título. */
  subtitle?: ReactNode;
  /** Ações do cartão, no rodapé, alinhadas ao fim. */
  actions?: ReactNode;
  /** Conteúdo do cartão, entre o cabeçalho e as ações. */
  children?: ReactNode;
  /** Composição (a `Section` assenta o quadro com sombra). */
  className?: string;
}

// O cartão é folha (`bg-card`) com o fio de estrutura (`border-border`). O
// vocabulário serve só ao `tonal`, estático (sem hover): o `flat` neutro dele
// é a superfície invertida (fundo de tinta) e o `outlined`, o contorno de
// controle (`border-input`), certos para chip e botão e errados para um
// quadro. Aqui o `flat` é a folha sem fio e o `outlined`, a folha com fio.
// O `--surface` repete o fundo para as peças fixas de dentro (cabeçalho e
// rodapé da DataTable, via `bg-surface`) cobrirem o que rola sem destoar.
function cardSurface(variant: CardVariant): string {
  if (variant === "tonal")
    return cn(
      surfaceProps("tonal", "neutral", { interactive: false }).className,
      "[--surface:var(--secondary)]",
    );
  if (variant === "outlined")
    return "border-border bg-card text-card-foreground [--surface:var(--card)]";
  return "bg-card text-card-foreground [--surface:var(--card)]";
}

/**
 * Superfície de quadro: cartão de resumo, grupo de campos, bloco de detalhe.
 * Raio do papel quadro (`xl`), fio de 1px no `outlined` e área de título,
 * conteúdo e ações. A `Section` com `variant="card"` desenha este cartão.
 *
 * O cartão não encosta peça própria na borda. Quem encostar uma (bloco de
 * código, imagem) segue a regra do raio aninhado do DESIGN.md: o raio do
 * quadro menos o padding da densidade, em `calc()` sobre os tokens.
 *
 * Quadro dentro de quadro não: a peça do kit que abriria o próprio cartão
 * (os filtros da tabela) sabe, pelo contexto (`useInsideCard`), que já está
 * num, e vira faixa separada por fio.
 *
 * `variant` e `density` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Card`; a `global` só alcança a densidade).
 */
export function Card(allProps: CardProps) {
  const {
    variant = "outlined",
    density,
    title,
    subtitle,
    actions,
    children,
    className,
  } = useKitDefaults("Card", allProps);
  const hasHeader = title != null || subtitle != null;
  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-xl border border-transparent",
        densityClass(density, "block"),
        cardSurface(variant),
        className,
      )}
    >
      {hasHeader && (
        <div className="flex min-w-0 flex-col gap-1">
          {title != null && (
            <div className="text-title text-balance [overflow-wrap:anywhere]">{title}</div>
          )}
          {subtitle != null && (
            <div className="max-w-[70ch] text-meta text-pretty text-muted-foreground">
              {subtitle}
            </div>
          )}
        </div>
      )}
      <InsideCardContext.Provider value>{children}</InsideCardContext.Provider>
      {actions != null && (
        <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>
      )}
    </div>
  );
}
