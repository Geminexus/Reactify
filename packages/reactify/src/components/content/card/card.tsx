import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { KitDefaults, useKitDefaults } from "../../../lib/kit-defaults";
import { InsideCardContext } from "./card-context";
import { densityClass, surfaceProps, type KitDensity } from "../../../foundations/vocabulary";

export type CardVariant = "outlined" | "flat" | "tonal" | "plain";

// No cabeçalho, a `ActionBar` não recolhe (a caixa mede o conteúdo, não a linha).
const headerActionsDefaults: KitDefaults = { ActionBar: { overflowBelow: false } };

/**
 * As partes internas do cartão, para `classNames`: `header` (o contêiner do
 * cabeçalho, que guarda título e linha de apoio e, com `headerActions`, vira
 * a linha com as ações à direita a partir de `sm`), `title`, `subtitle`,
 * `headerActions` (o contêiner só das ações do cabeçalho, filho direto do
 * `header`) e `actions` (o rodapé).
 */
export const cardParts = ["header", "title", "subtitle", "headerActions", "actions"] as const;
export type CardPart = (typeof cardParts)[number];

export interface CardProps extends Omit<ComponentProps<"div">, "title" | "className" | "children"> {
  /**
   * Superfície. `outlined` (padrão): folha com fio. `flat`: folha sem fio,
   * sobre fundo que já a destaca. `tonal`: fundo de papel batido, sem fio.
   * `plain`: sem superfície, sem fio e sem padding (seção solta na página).
   */
  variant?: CardVariant;
  /**
   * Nível do título (`2`, `3` ou `4`). Com ele, o `title` vai num heading e a
   * raiz vira `<section>` nomeada por ele (landmark `region`). Sem ele, a raiz
   * é um `div` e o título, um `div`.
   */
  headingLevel?: 2 | 3 | 4;
  /** Ações alinhadas ao título, no cabeçalho (por exemplo, uma `ActionBar`). */
  headerActions?: ReactNode;
  /**
   * Espaçamento interno (escala de bloco). Sem a prop nem padrão (`KitDefaults`), segue o `data-density`
   * do ancestral (`default` sem nenhum). Não vale para `variant="plain"`, que
   * não tem padding.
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
  /** Classes da raiz (sombra, margem, fio de separação). */
  className?: string;
  /**
   * Classes por parte (`cardParts`): `header`, `title`, `subtitle`,
   * `headerActions` e `actions`. Somam às do kit e às dos padrões; no
   * conflito, vence a daqui.
   */
  classNames?: ClassNames<CardPart>;
  /**
   * Padrões para o conteúdo do cartão: o Card os aplica com um `KitDefaults`
   * em volta dos filhos, por cima dos de fora. Vence o `defaults` da chave
   * `Card` dos padrões (substitui, não soma).
   */
  defaults?: KitDefaults;
}

// O cartão é folha (`bg-card`) com o fio de estrutura (`border-border`). O
// vocabulário serve só ao `tonal`, estático (sem hover): o `flat` neutro dele
// é a superfície invertida (fundo de tinta) e o `outlined`, o contorno de
// controle (`border-input`), certos para chip e botão e errados para um
// quadro. Aqui o `flat` é a folha sem fio e o `outlined`, a folha com fio.
// O `--surface` repete o fundo para as peças fixas de dentro (cabeçalho e
// rodapé da DataTable, via `bg-surface`) cobrirem o que rola sem destoar.
// Com `density`, o padding lê a variável daquela densidade; a raiz repete o
// valor em `--density-block-padding` para a mídia de ponta a ponta (e quem
// mais a ler dentro do cartão) seguir o mesmo padding, não o do ancestral.
const densityBlockVar: Record<KitDensity, string> = {
  default: "[--density-block-padding:var(--density-default-block-padding)]",
  comfortable: "[--density-block-padding:var(--density-comfortable-block-padding)]",
  compact: "[--density-block-padding:var(--density-compact-block-padding)]",
};

function cardSurface(variant: CardVariant): string {
  if (variant === "tonal")
    return cn(
      surfaceProps("tonal", "neutral", { interactive: false }).className,
      "[--surface:var(--secondary)]",
    );
  if (variant === "plain") return "";
  if (variant === "outlined")
    return "border-border bg-card text-card-foreground [--surface:var(--card)]";
  return "bg-card text-card-foreground [--surface:var(--card)]";
}

/**
 * Superfície de quadro: cartão de resumo, grupo de campos, bloco de detalhe.
 * Raio do papel quadro (`xl`), fio de 1px no `outlined` e área de título,
 * conteúdo e ações. Com `headingLevel`, vira a seção da página (`region`
 * nomeada pelo título); com `variant="plain"`, é a seção sem quadro.
 *
 * O cartão não encosta peça própria na borda. Quem encostar uma (bloco de
 * código, imagem) segue a regra do raio aninhado do DESIGN.md: o raio do
 * quadro menos o padding da densidade, em `calc()` sobre os tokens.
 *
 * Quadro dentro de quadro não: a peça do kit que abriria o próprio cartão
 * (os filtros da tabela) sabe, pelo contexto (`useInsideCard`), que já está
 * num, e vira faixa separada por fio.
 *
 * `variant`, `density` e `defaults` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Card`; a `global` alcança a densidade e as variantes
 * `outlined`, `flat`, `tonal` e `plain`). Na mesma chave, `className` e
 * `classNames` somam às da instância.
 */
export function Card(allProps: CardProps) {
  const {
    variant = "outlined",
    density,
    title,
    subtitle,
    headingLevel,
    headerActions,
    actions,
    children,
    className,
    classNames,
    defaults,
    ...rest
  } = useKitDefaults("Card", allProps);
  const headingId = useId();
  const hasHeader = title != null || subtitle != null || headerActions != null;
  const Root = headingLevel ? "section" : "div";
  const Title = headingLevel ? (["h2", "h3", "h4"] as const)[headingLevel - 2] : "div";
  const texts = (
    <>
      {title != null && (
        <Title
          id={headingLevel ? headingId : undefined}
          className={cn(
            "text-title text-balance [overflow-wrap:anywhere]",
            headingLevel && "text-foreground",
            classNames?.title,
          )}
        >
          {title}
        </Title>
      )}
      {subtitle != null && (
        <div
          className={cn(
            "max-w-[70ch] text-meta text-pretty text-muted-foreground",
            classNames?.subtitle,
          )}
        >
          {subtitle}
        </div>
      )}
    </>
  );
  // Padrões do conteúdo: só envolve os filhos quando há `defaults` (prop ou chave).
  const content = defaults ? <KitDefaults value={defaults}>{children}</KitDefaults> : children;
  return (
    <Root
      {...rest}
      data-slot="card"
      data-variant={variant}
      aria-labelledby={headingLevel && title != null ? headingId : rest["aria-labelledby"]}
      className={cn(
        "flex min-w-0 flex-col gap-4",
        variant !== "plain" && "rounded-xl border border-transparent",
        variant !== "plain" && densityClass(density, "block"),
        variant !== "plain" && density !== undefined && densityBlockVar[density],
        cardSurface(variant),
        className,
      )}
    >
      {hasHeader && (
        <div
          className={cn(
            headerActions != null
              ? "flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
              : "flex min-w-0 flex-col gap-1",
            classNames?.header,
          )}
        >
          {headerActions != null ? (
            <>
              <div className="flex min-w-0 flex-col gap-1">{texts}</div>
              <div className={cn("flex shrink-0 items-center gap-2", classNames?.headerActions)}>
                {/* A caixa das ações tem o tamanho delas: a `ActionBar` aqui se
                    veria sempre estreita e recolheria. A prop da instância vence. */}
                <KitDefaults value={headerActionsDefaults}>{headerActions}</KitDefaults>
              </div>
            </>
          ) : (
            texts
          )}
        </div>
      )}
      {/* O `plain` não é quadro: não marca a árvore como "dentro de um cartão". */}
      {variant === "plain" ? (
        content
      ) : (
        <InsideCardContext.Provider value>{content}</InsideCardContext.Provider>
      )}
      {actions != null && (
        <div className={cn("flex flex-wrap items-center justify-end gap-2", classNames?.actions)}>
          {actions}
        </div>
      )}
    </Root>
  );
}
