import type { CSSProperties } from "react";

import { cn } from "../../../lib/utils";
import type { ResponsiveTables } from "../../../lib/responsive-classes";
import {
  isKitTone,
  surfaceProps,
  type DensityStep,
  type KitColor,
} from "../../../foundations/vocabulary";
import type { CardLayout, CardVariant } from "./card";

/*
 * O visual do `Card` por tabelas estáticas (as classes inteiras no fonte: o
 * Tailwind só gera o que lê) e a superfície de cada variante.
 */
// Com `density`, o padding lê a variável daquela densidade; a raiz repete o
// valor em `--density-block-padding` para a mídia de ponta a ponta (e quem
// mais a ler dentro do cartão) seguir o mesmo padding, não o do ancestral. O
// `inherit` (a densidade da subárvore num breakpoint) devolve a variável à do
// ancestral; na base, sem densidade, não há o que repetir.
export const cardDensityVarTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "",
      default: "[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "[--density-block-padding:var(--density-compact-block-padding)]",
    },
    sm: {
      inherit: "sm:[--density-block-padding:inherit]",
      default: "sm:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "sm:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "sm:[--density-block-padding:var(--density-compact-block-padding)]",
    },
    md: {
      inherit: "md:[--density-block-padding:inherit]",
      default: "md:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "md:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "md:[--density-block-padding:var(--density-compact-block-padding)]",
    },
    lg: {
      inherit: "lg:[--density-block-padding:inherit]",
      default: "lg:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "lg:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "lg:[--density-block-padding:var(--density-compact-block-padding)]",
    },
    xl: {
      inherit: "xl:[--density-block-padding:inherit]",
      default: "xl:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "xl:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "xl:[--density-block-padding:var(--density-compact-block-padding)]",
    },
  },
  container: {
    base: {
      inherit: "",
      default: "[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "[--density-block-padding:var(--density-compact-block-padding)]",
    },
    sm: {
      inherit: "@kit-sm:[--density-block-padding:inherit]",
      default: "@kit-sm:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "@kit-sm:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "@kit-sm:[--density-block-padding:var(--density-compact-block-padding)]",
    },
    md: {
      inherit: "@kit-md:[--density-block-padding:inherit]",
      default: "@kit-md:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "@kit-md:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "@kit-md:[--density-block-padding:var(--density-compact-block-padding)]",
    },
    lg: {
      inherit: "@kit-lg:[--density-block-padding:inherit]",
      default: "@kit-lg:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "@kit-lg:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "@kit-lg:[--density-block-padding:var(--density-compact-block-padding)]",
    },
    xl: {
      inherit: "@kit-xl:[--density-block-padding:inherit]",
      default: "@kit-xl:[--density-block-padding:var(--density-default-block-padding)]",
      comfortable: "@kit-xl:[--density-block-padding:var(--density-comfortable-block-padding)]",
      compact: "@kit-xl:[--density-block-padding:var(--density-compact-block-padding)]",
    },
  },
};

// O layout por CSS, em três tabelas (tela e contêiner). O `flow` vale para as
// duas caixas que o kit põe em volta das partes: no `vertical` elas são
// `contents` e as partes seguem como itens da coluna da raiz (o desenho de
// sempre); no `horizontal`, a de fora vira a linha (mídia, centro, ações) e a
// de dentro, a coluna do centro (cabeçalho e corpo).
export const cardFlowTables: ResponsiveTables<CardLayout> = {
  screen: {
    base: { vertical: "contents", horizontal: "flex" },
    sm: { vertical: "sm:contents", horizontal: "sm:flex" },
    md: { vertical: "md:contents", horizontal: "md:flex" },
    lg: { vertical: "lg:contents", horizontal: "lg:flex" },
    xl: { vertical: "xl:contents", horizontal: "xl:flex" },
  },
  container: {
    base: { vertical: "contents", horizontal: "flex" },
    sm: { vertical: "@kit-sm:contents", horizontal: "@kit-sm:flex" },
    md: { vertical: "@kit-md:contents", horizontal: "@kit-md:flex" },
    lg: { vertical: "@kit-lg:contents", horizontal: "@kit-lg:flex" },
    xl: { vertical: "@kit-xl:contents", horizontal: "@kit-xl:flex" },
  },
};

// A mídia encosta na borda: no `vertical`, nos lados e no topo, com o raio de
// cima; no `horizontal`, no início, no topo e embaixo, com o raio do início e a
// largura de `--card-media-width`. A margem (`--card-bleed`) e os raios
// (`--card-media-radius` na borda do quadro, `--card-media-inner-radius` do
// lado de dentro) vêm da variante, na própria caixa. Cada valor escreve todas
// as margens e cantos, para a troca num breakpoint não herdar o outro.
export const cardMediaTables: ResponsiveTables<CardLayout> = {
  screen: {
    base: {
      vertical:
        "mx-[calc(var(--card-bleed)*-1)] mt-[calc(var(--card-bleed)*-1)] mb-0 w-auto rounded-ss-[var(--card-media-radius)] rounded-se-[var(--card-media-radius)] rounded-es-[var(--card-media-inner-radius)] rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "my-[calc(var(--card-bleed)*-1)] ms-[calc(var(--card-bleed)*-1)] me-0 w-[var(--card-media-width,min(35%,14rem))] rounded-ss-[var(--card-media-radius)] rounded-es-[var(--card-media-radius)] rounded-se-[var(--card-media-inner-radius)] rounded-ee-[var(--card-media-inner-radius)] *:h-full",
    },
    sm: {
      vertical:
        "sm:mx-[calc(var(--card-bleed)*-1)] sm:mt-[calc(var(--card-bleed)*-1)] sm:mb-0 sm:w-auto sm:rounded-ss-[var(--card-media-radius)] sm:rounded-se-[var(--card-media-radius)] sm:rounded-es-[var(--card-media-inner-radius)] sm:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "sm:my-[calc(var(--card-bleed)*-1)] sm:ms-[calc(var(--card-bleed)*-1)] sm:me-0 sm:w-[var(--card-media-width,min(35%,14rem))] sm:rounded-ss-[var(--card-media-radius)] sm:rounded-es-[var(--card-media-radius)] sm:rounded-se-[var(--card-media-inner-radius)] sm:rounded-ee-[var(--card-media-inner-radius)] sm:*:h-full",
    },
    md: {
      vertical:
        "md:mx-[calc(var(--card-bleed)*-1)] md:mt-[calc(var(--card-bleed)*-1)] md:mb-0 md:w-auto md:rounded-ss-[var(--card-media-radius)] md:rounded-se-[var(--card-media-radius)] md:rounded-es-[var(--card-media-inner-radius)] md:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "md:my-[calc(var(--card-bleed)*-1)] md:ms-[calc(var(--card-bleed)*-1)] md:me-0 md:w-[var(--card-media-width,min(35%,14rem))] md:rounded-ss-[var(--card-media-radius)] md:rounded-es-[var(--card-media-radius)] md:rounded-se-[var(--card-media-inner-radius)] md:rounded-ee-[var(--card-media-inner-radius)] md:*:h-full",
    },
    lg: {
      vertical:
        "lg:mx-[calc(var(--card-bleed)*-1)] lg:mt-[calc(var(--card-bleed)*-1)] lg:mb-0 lg:w-auto lg:rounded-ss-[var(--card-media-radius)] lg:rounded-se-[var(--card-media-radius)] lg:rounded-es-[var(--card-media-inner-radius)] lg:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "lg:my-[calc(var(--card-bleed)*-1)] lg:ms-[calc(var(--card-bleed)*-1)] lg:me-0 lg:w-[var(--card-media-width,min(35%,14rem))] lg:rounded-ss-[var(--card-media-radius)] lg:rounded-es-[var(--card-media-radius)] lg:rounded-se-[var(--card-media-inner-radius)] lg:rounded-ee-[var(--card-media-inner-radius)] lg:*:h-full",
    },
    xl: {
      vertical:
        "xl:mx-[calc(var(--card-bleed)*-1)] xl:mt-[calc(var(--card-bleed)*-1)] xl:mb-0 xl:w-auto xl:rounded-ss-[var(--card-media-radius)] xl:rounded-se-[var(--card-media-radius)] xl:rounded-es-[var(--card-media-inner-radius)] xl:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "xl:my-[calc(var(--card-bleed)*-1)] xl:ms-[calc(var(--card-bleed)*-1)] xl:me-0 xl:w-[var(--card-media-width,min(35%,14rem))] xl:rounded-ss-[var(--card-media-radius)] xl:rounded-es-[var(--card-media-radius)] xl:rounded-se-[var(--card-media-inner-radius)] xl:rounded-ee-[var(--card-media-inner-radius)] xl:*:h-full",
    },
  },
  container: {
    base: {
      vertical:
        "mx-[calc(var(--card-bleed)*-1)] mt-[calc(var(--card-bleed)*-1)] mb-0 w-auto rounded-ss-[var(--card-media-radius)] rounded-se-[var(--card-media-radius)] rounded-es-[var(--card-media-inner-radius)] rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "my-[calc(var(--card-bleed)*-1)] ms-[calc(var(--card-bleed)*-1)] me-0 w-[var(--card-media-width,min(35%,14rem))] rounded-ss-[var(--card-media-radius)] rounded-es-[var(--card-media-radius)] rounded-se-[var(--card-media-inner-radius)] rounded-ee-[var(--card-media-inner-radius)] *:h-full",
    },
    sm: {
      vertical:
        "@kit-sm:mx-[calc(var(--card-bleed)*-1)] @kit-sm:mt-[calc(var(--card-bleed)*-1)] @kit-sm:mb-0 @kit-sm:w-auto @kit-sm:rounded-ss-[var(--card-media-radius)] @kit-sm:rounded-se-[var(--card-media-radius)] @kit-sm:rounded-es-[var(--card-media-inner-radius)] @kit-sm:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "@kit-sm:my-[calc(var(--card-bleed)*-1)] @kit-sm:ms-[calc(var(--card-bleed)*-1)] @kit-sm:me-0 @kit-sm:w-[var(--card-media-width,min(35%,14rem))] @kit-sm:rounded-ss-[var(--card-media-radius)] @kit-sm:rounded-es-[var(--card-media-radius)] @kit-sm:rounded-se-[var(--card-media-inner-radius)] @kit-sm:rounded-ee-[var(--card-media-inner-radius)] @kit-sm:*:h-full",
    },
    md: {
      vertical:
        "@kit-md:mx-[calc(var(--card-bleed)*-1)] @kit-md:mt-[calc(var(--card-bleed)*-1)] @kit-md:mb-0 @kit-md:w-auto @kit-md:rounded-ss-[var(--card-media-radius)] @kit-md:rounded-se-[var(--card-media-radius)] @kit-md:rounded-es-[var(--card-media-inner-radius)] @kit-md:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "@kit-md:my-[calc(var(--card-bleed)*-1)] @kit-md:ms-[calc(var(--card-bleed)*-1)] @kit-md:me-0 @kit-md:w-[var(--card-media-width,min(35%,14rem))] @kit-md:rounded-ss-[var(--card-media-radius)] @kit-md:rounded-es-[var(--card-media-radius)] @kit-md:rounded-se-[var(--card-media-inner-radius)] @kit-md:rounded-ee-[var(--card-media-inner-radius)] @kit-md:*:h-full",
    },
    lg: {
      vertical:
        "@kit-lg:mx-[calc(var(--card-bleed)*-1)] @kit-lg:mt-[calc(var(--card-bleed)*-1)] @kit-lg:mb-0 @kit-lg:w-auto @kit-lg:rounded-ss-[var(--card-media-radius)] @kit-lg:rounded-se-[var(--card-media-radius)] @kit-lg:rounded-es-[var(--card-media-inner-radius)] @kit-lg:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "@kit-lg:my-[calc(var(--card-bleed)*-1)] @kit-lg:ms-[calc(var(--card-bleed)*-1)] @kit-lg:me-0 @kit-lg:w-[var(--card-media-width,min(35%,14rem))] @kit-lg:rounded-ss-[var(--card-media-radius)] @kit-lg:rounded-es-[var(--card-media-radius)] @kit-lg:rounded-se-[var(--card-media-inner-radius)] @kit-lg:rounded-ee-[var(--card-media-inner-radius)] @kit-lg:*:h-full",
    },
    xl: {
      vertical:
        "@kit-xl:mx-[calc(var(--card-bleed)*-1)] @kit-xl:mt-[calc(var(--card-bleed)*-1)] @kit-xl:mb-0 @kit-xl:w-auto @kit-xl:rounded-ss-[var(--card-media-radius)] @kit-xl:rounded-se-[var(--card-media-radius)] @kit-xl:rounded-es-[var(--card-media-inner-radius)] @kit-xl:rounded-ee-[var(--card-media-inner-radius)]",
      horizontal:
        "@kit-xl:my-[calc(var(--card-bleed)*-1)] @kit-xl:ms-[calc(var(--card-bleed)*-1)] @kit-xl:me-0 @kit-xl:w-[var(--card-media-width,min(35%,14rem))] @kit-xl:rounded-ss-[var(--card-media-radius)] @kit-xl:rounded-es-[var(--card-media-radius)] @kit-xl:rounded-se-[var(--card-media-inner-radius)] @kit-xl:rounded-ee-[var(--card-media-inner-radius)] @kit-xl:*:h-full",
    },
  },
};

// As ações: no `vertical`, a linha do rodapé alinhada ao fim; no
// `horizontal`, a coluna à direita, um botão embaixo do outro, com a largura do
// maior e centrada na altura do cartão. A coluna não inverte a ordem: a ordem
// do DOM é a da tela (WCAG 2.4.3), então a última ação, a principal, fica
// embaixo, e a mesma lista serve aos dois layouts. No `horizontal`, a
// coluna cresce (`grow`): quando desce para baixo do centro, por falta de
// largura, ocupa a linha toda.
export const cardActionsTables: ResponsiveTables<CardLayout> = {
  screen: {
    base: {
      vertical: "flex-row flex-wrap items-center justify-end grow-0",
      horizontal: "flex-col flex-nowrap items-stretch justify-center grow",
    },
    sm: {
      vertical: "sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:grow-0",
      horizontal: "sm:flex-col sm:flex-nowrap sm:items-stretch sm:justify-center sm:grow",
    },
    md: {
      vertical: "md:flex-row md:flex-wrap md:items-center md:justify-end md:grow-0",
      horizontal: "md:flex-col md:flex-nowrap md:items-stretch md:justify-center md:grow",
    },
    lg: {
      vertical: "lg:flex-row lg:flex-wrap lg:items-center lg:justify-end lg:grow-0",
      horizontal: "lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-center lg:grow",
    },
    xl: {
      vertical: "xl:flex-row xl:flex-wrap xl:items-center xl:justify-end xl:grow-0",
      horizontal: "xl:flex-col xl:flex-nowrap xl:items-stretch xl:justify-center xl:grow",
    },
  },
  container: {
    base: {
      vertical: "flex-row flex-wrap items-center justify-end grow-0",
      horizontal: "flex-col flex-nowrap items-stretch justify-center grow",
    },
    sm: {
      vertical:
        "@kit-sm:flex-row @kit-sm:flex-wrap @kit-sm:items-center @kit-sm:justify-end @kit-sm:grow-0",
      horizontal:
        "@kit-sm:flex-col @kit-sm:flex-nowrap @kit-sm:items-stretch @kit-sm:justify-center @kit-sm:grow",
    },
    md: {
      vertical:
        "@kit-md:flex-row @kit-md:flex-wrap @kit-md:items-center @kit-md:justify-end @kit-md:grow-0",
      horizontal:
        "@kit-md:flex-col @kit-md:flex-nowrap @kit-md:items-stretch @kit-md:justify-center @kit-md:grow",
    },
    lg: {
      vertical:
        "@kit-lg:flex-row @kit-lg:flex-wrap @kit-lg:items-center @kit-lg:justify-end @kit-lg:grow-0",
      horizontal:
        "@kit-lg:flex-col @kit-lg:flex-nowrap @kit-lg:items-stretch @kit-lg:justify-center @kit-lg:grow",
    },
    xl: {
      vertical:
        "@kit-xl:flex-row @kit-xl:flex-wrap @kit-xl:items-center @kit-xl:justify-end @kit-xl:grow-0",
      horizontal:
        "@kit-xl:flex-col @kit-xl:flex-nowrap @kit-xl:items-stretch @kit-xl:justify-center @kit-xl:grow",
    },
  },
};

// O cartão é folha (`bg-card`) com o fio de estrutura (`border-border`). O
// vocabulário serve só ao `tonal`: o `flat` neutro dele é a superfície
// invertida (fundo de tinta) e o `outlined`, o contorno de controle
// (`border-input`), certos para chip e botão e errados para um quadro. Aqui o
// `flat` é a folha sem fio e o `outlined`, a folha com fio. Clicável (`href`),
// o cartão ganha a tinta de hover do vocabulário (a do `tonal` no `tonal`, a
// do `text` neutro no `outlined` e no `flat`) e, no `outlined`, o fio de
// controle no hover. O `plain` não tem superfície nem tinta: o hover só
// sublinha o título.
// O `--surface` repete o fundo para as peças fixas de dentro (cabeçalho e
// rodapé da DataTable, via `bg-surface`) cobrirem o que rola sem destoar.
export function cardSurface(variant: CardVariant, interactive: boolean): string {
  if (variant === "tonal")
    return cn(
      surfaceProps("tonal", "neutral", { interactive }).className,
      // Os filhos leem o tonal neutro um degrau acima (e o hover dele, um
      // além): o chip e o avatar tonais não somem no fundo do cartão. Só o
      // hover do tonal neutro muda: o `--accent` dos outros (item da lista,
      // menu) fica o do tema, com os pares de contraste dele.
      "[--surface:var(--secondary)] *:[--secondary:var(--secondary-raised)] *:[--tonal-hover:var(--accent-raised)]",
    );
  // O `solo` é a superfície neutra do vocabulário (`muted`, sem fio), com o
  // `--surface` igual para as peças fixas de dentro.
  if (variant === "solo")
    return cn(
      surfaceProps("solo", "neutral", { interactive }).className,
      "[--surface:var(--muted)]",
    );
  if (variant === "plain") return "";
  const hover = interactive ? surfaceProps("text", "neutral").className : "";
  if (variant === "outlined")
    return cn(
      "border-border bg-card text-card-foreground [--surface:var(--card)]",
      hover,
      interactive && "hover:border-input",
    );
  return cn("bg-card text-card-foreground [--surface:var(--card)]", hover);
}

// O cartão com `color`: a superfície do vocabulário na cor, como no `Chip` e
// no `Avatar` (`flat` sólido com o texto de contraste, `tonal` tingido,
// `outlined` com o fio e o texto na cor, sobre a folha; `solo` o fundo neutro
// com o texto na cor; `plain` só o texto).
// No `flat` e no `tonal`, o texto de apoio (`text-muted-foreground`) segue o
// texto do cartão: o cinza do tema não tem par AA garantido sobre a cor. Com
// cor livre, o `tonal` e o `outlined` não pintam o texto (a cor livre não tem
// par nos dois temas: uma cor escura some no tema escuro): o `tonal` tinge a
// folha e o `outlined` pinta só o fio, e o texto fica o do cartão.
export function cardColorSurface(
  variant: CardVariant,
  color: KitColor,
  interactive: boolean,
): { className: string; style?: CSSProperties } {
  const surface =
    !isKitTone(color) && (variant === "tonal" || variant === "outlined")
      ? {
          className: freeCardSurface[variant][interactive ? 1 : 0],
          style: { "--kit-color": color } as CSSProperties,
        }
      : surfaceProps(variant, color, { interactive });
  return {
    className: cn(
      surface.className,
      variant === "outlined" && "bg-card [--surface:var(--card)]",
      variant === "solo" && "[--surface:var(--muted)]",
      (variant === "flat" || variant === "tonal") && "[--muted-foreground:currentColor]",
    ),
    style: surface.style,
  };
}

// A cor livre no `tonal` e no `outlined` do cartão: [estático, clicável].
const freeCardSurface = {
  tonal: [
    "bg-[color-mix(in_oklch,var(--kit-color)_18%,var(--card))] text-card-foreground",
    "bg-[color-mix(in_oklch,var(--kit-color)_18%,var(--card))] text-card-foreground hover:bg-[color-mix(in_oklch,var(--kit-color)_26%,var(--card))]",
  ],
  outlined: [
    "border-(--kit-color) text-card-foreground",
    "border-(--kit-color) text-card-foreground hover:bg-[color-mix(in_oklch,var(--kit-color)_8%,var(--card))]",
  ],
} as const;

// O raio do quadro menos o fio de 1px: a mídia e a camada da barra encostam na
// borda de dentro, e o raio aninhado acompanha a curva do quadro.
export const innerRadius = "rounded-[calc(var(--radius-xl)-1px)]";

// As variáveis que as tabelas da mídia leem: no quadro, a mídia sangra o
// padding e repete o raio de dentro só do lado da borda; sem quadro (`plain`),
// não sangra e fica arredondada nos quatro cantos.
export const framedMediaVars =
  "[--card-bleed:var(--density-block-padding)] [--card-media-radius:calc(var(--radius-xl)-1px)] [--card-media-inner-radius:0px]";
export const plainMediaVars =
  "[--card-bleed:0px] [--card-media-radius:var(--radius-xl)] [--card-media-inner-radius:var(--radius-xl)]";
