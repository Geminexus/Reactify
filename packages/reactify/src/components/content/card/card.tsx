import { Children, useId, type ComponentProps, type ReactNode, type Ref } from "react";

import { cn } from "../../../lib/utils";
import {
  hasContent,
  mergeSlotProps,
  renderSlot,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { KitDefaults, useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import {
  ResponsiveScopeProvider,
  useResponsiveScope,
  useResponsiveScopeContainer,
  useScopeElement,
} from "../../../lib/responsive-scope";
import { Progress, type ProgressPart, type ProgressSize } from "../../feedback/progress/progress";
import { InsideCardContext } from "./card-context";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import {
  surfaceProps,
  type DensityStep,
  type KitColor,
  type HeadingLevel,
  type KitDensity,
} from "../../../foundations/vocabulary";
import { headingTag } from "../../../lib/heading";

export type CardVariant = "outlined" | "flat" | "tonal" | "plain";

/**
 * A forma do cartão: `vertical` (mídia no topo, cabeçalho, corpo e rodapé
 * empilhados) ou `horizontal` (mídia à esquerda, cabeçalho e corpo no centro e
 * as ações à direita, uma embaixo da outra).
 */
export type CardLayout = "vertical" | "horizontal";

// No cabeçalho, a `ActionBar` não recolhe (a caixa mede o conteúdo, não a linha).
const headerActionsDefaults: KitDefaults = { ActionBar: { overflowBelow: false } };

/**
 * As partes internas do cartão, para `classNames`: `media` (a caixa da mídia
 * de ponta a ponta, no topo; no `horizontal`, à esquerda), `header` (o
 * contêiner do cabeçalho, que guarda ícone, título e linha de apoio e, com
 * `headerActions`, vira a linha com as ações à direita a partir de `sm`),
 * `prependIcon` (a caixa do ícone à frente do título), `title`, `subtitle`,
 * `headerActions` (o contêiner só das ações do cabeçalho, filho direto do
 * `header`), `body` (o contêiner do conteúdo, os `children`), `actions` (o
 * rodapé; no `horizontal`, a coluna à direita) e `loader` (a camada da barra
 * de carregamento, no topo).
 */
export const cardParts = [
  "media",
  "header",
  "prependIcon",
  "title",
  "subtitle",
  "headerActions",
  "body",
  "actions",
  "loader",
] as const;
export type CardPart = (typeof cardParts)[number];

/** Os atributos `data-*` estáveis do Card (`StateAttribute`), na raiz. */
export const cardStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["outlined", "flat", "tonal", "plain"],
    when: "A superfície em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-loading",
    when: "Carregando (`loading`), com a barra no topo e `aria-busy`.",
  },
  {
    part: "root",
    attr: "data-layout",
    values: ["vertical", "horizontal"],
    when: "O layout em vigor: o `layout` resolvido pelo breakpoint (da tela ou do contêiner, como o desenho). No servidor e antes da medida, vale o da `base`.",
  },
] as const satisfies readonly StateAttribute<CardPart>[];

/**
 * A subpeça do kit que o cartão desenha, para o `slotProps`. Soma às props do
 * cartão e vence os padrões do `Progress`.
 */
export interface CardSlotProps {
  /**
   * A barra do `loading`: `size`, `color`, `className` e `classNames` (as
   * partes do `Progress`).
   */
  progress: {
    size?: ProgressSize;
    color?: KitColor;
    className?: string;
    classNames?: ClassNames<ProgressPart>;
  };
}

export interface CardProps
  extends Omit<ComponentProps<"section">, "title" | "className" | "children">, KitCommonProps {
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * Padrão: segue o escopo de fora (a tela, ou o painel, drawer ou diálogo em
   * volta). `"container"` faz o cartão ser contêiner de breakpoint (a raiz
   * ganha `@container`, e as variantes `@kit-md:` do conteúdo consultam a
   * largura dele). Não é o padrão porque o `container-type: inline-size` tira
   * a largura que vem do conteúdo: o cartão que tem a largura do que leva
   * (item de `flex` sem largura, pai centralizado) viraria só o padding. Use
   * quando a largura do cartão vem do pai (coluna da grade, painel, `w-full`).
   * `"screen"` faz o conteúdo seguir a tela mesmo dentro de um contêiner. O
   * `hide` do próprio cartão segue o escopo de fora.
   */
  breakpointsOf?: "screen" | "container";
  /**
   * Superfície. `outlined` (padrão): folha com fio. `flat`: folha sem fio,
   * sobre fundo que já a destaca. `tonal`: fundo de papel batido, sem fio;
   * dentro dele, o tonal neutro (chip, avatar, selo) sobe um degrau
   * (`--secondary-raised`) para não sumir no fundo. `plain`: sem superfície, sem fio e sem padding (seção solta na página).
   *
   * @default "outlined"
   */
  variant?: CardVariant;
  /**
   * Nível do título (`1` a `6`). Com ele, o `title` vai num heading (`h1`–`h6`)
   * e a raiz vira `<section>` nomeada por ele (landmark `region`). Sem ele, a
   * raiz é um `div` e o título, um `div`. Por isso as props nativas e o `ref`
   * são os de `HTMLElement` (`ComponentProps<"section">`), que servem aos dois.
   */
  headingLevel?: HeadingLevel;
  /** Ações alinhadas ao título, no cabeçalho (por exemplo, uma `ActionBar`). */
  headerActions?: ReactNode;
  /**
   * Espaçamento interno (escala de bloco). Sem a prop nem padrão (`KitDefaults`), segue o `data-density`
   * do ancestral (`default` sem nenhum). Não vale para `variant="plain"`, que
   * não tem padding. Com ela, o bloco de dentro do cartão segue o cartão
   * (`--density-block-padding`, que a `media` lê); linha e campo seguem o
   * ancestral. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`),
   * resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /** Título do cartão. Para um título de seção, passe o próprio heading. */
  title?: ReactNode;
  /** Linha de apoio sob o título. */
  subtitle?: ReactNode;
  /**
   * Ações do cartão: no rodapé, alinhadas ao fim; no `horizontal`, numa coluna
   * à direita, uma embaixo da outra, com a última (a principal, na ponta da
   * linha) no topo.
   */
  actions?: ReactNode;
  /**
   * A forma: `vertical` (padrão: mídia no topo, cabeçalho, corpo e rodapé
   * empilhados) ou `horizontal` (mídia à esquerda, com a altura do cartão;
   * cabeçalho e corpo no centro; ações à direita, uma embaixo da outra, com a
   * última no topo).
   * Aceita valor por breakpoint (`{ base: "vertical", md: "horizontal" }`),
   * resolvido por CSS no escopo do cartão: com `breakpointsOf="container"`,
   * segue a largura do próprio cartão. O layout em vigor sai em `data-layout`.
   * No `horizontal`, a largura da mídia vem de `--card-media-width` (padrão
   * `min(35%, 14rem)`), que o app troca no `className` ou em `classNames.media`.
   * O centro pede ao menos 14rem: sem largura para ele e as ações lado a lado,
   * as ações descem para baixo do conteúdo, na largura dele. Num cartão que
   * vive em colunas, prefira `breakpointsOf="container"` com o `layout` por
   * breakpoint: a troca segue a largura do cartão, não a da tela.
   */
  layout?: Responsive<CardLayout>;
  /**
   * Conteúdo do cartão, entre o cabeçalho e as ações, dentro da caixa `body`
   * (coluna com `gap-4`; vazia, some). Classe de item da raiz (`flex-1`,
   * `mt-auto`) não age no conteúdo: empurrar as ações para o pé vai em
   * `classNames.actions` (`"mt-auto"`), e o espaço do conteúdo, em
   * `classNames.body`.
   */
  children?: ReactNode;
  /**
   * Mídia de ponta a ponta, acima do cabeçalho (`<img>`, `<video>`, um quadro).
   * O kit a leva até a borda em qualquer densidade e repete no topo o raio do
   * quadro; o filho ocupa a largura (`w-full`), e a proporção fica com ele
   * (`aspect-video object-cover`). No `plain`, a mídia fica arredondada, sem
   * margem negativa.
   */
  media?: ReactNode;
  /**
   * Destino do cartão inteiro. O link fica no título (nome acessível é o
   * título) e se estica sobre o cartão: o clique em qualquer ponto navega,
   * e o `linkRenderer` do `KitProvider` desenha o link. As `actions` e o
   * `headerActions` ficam acima dele e não navegam. Controle posto no
   * conteúdo fica sob o link: leve-o às ações ou dê a ele `relative z-1`.
   * Exige `title`.
   */
  href?: string;
  /**
   * Carregando: barra indeterminada no topo do cartão (o `Progress` do kit,
   * anunciada como `messages.loading`) e `aria-busy` na raiz. O conteúdo
   * segue à mostra.
   */
  loading?: boolean;
  /**
   * Ícone à frente do título, numa caixa tonal (`<TruckIcon aria-hidden />`,
   * de qualquer biblioteca). O kit dimensiona o ícone por CSS.
   */
  prependIcon?: ReactNode;
  /** Classes da raiz (sombra, margem, fio de separação). */
  className?: string;
  /**
   * Classes por parte (`cardParts`): `media`, `header`, `prependIcon`,
   * `title`, `subtitle`, `headerActions`, `body`, `actions` e `loader`. Somam
   * às do kit e às dos padrões; no conflito, vence a daqui.
   */
  classNames?: ClassNames<CardPart>;
  /**
   * Props da subpeça `progress` (`CardSlotProps`), somadas às do cartão: o
   * tamanho, a cor e as classes da barra do `loading`.
   *
   * @example
   * <Card loading title="Pedido" slotProps={{ progress: { color: "success" } }} />
   */
  slotProps?: SlotProps<CardSlotProps>;
  /**
   * Conteúdo das partes, para usar o cartão como esqueleto e trocar uma
   * região: `media`, `header` (o cabeçalho inteiro: ícone, textos e
   * `headerActions`), `title` (o texto do título, dentro do link do cartão
   * clicável), `body` (o conteúdo) e `actions` (o rodapé). Cada slot recebe a
   * prop da parte (`{ title }`, `{ children }`…) e o padrão (`renderDefault`);
   * o kit mantém a caixa da parte, com a posição no layout e as classes dela.
   * O slot desenha a parte mesmo sem a prop; `null` a tira.
   */
  slots?: Slots<{
    media: { media: ReactNode };
    header: { title: ReactNode; subtitle: ReactNode };
    title: { title: ReactNode };
    body: { children: ReactNode };
    actions: { actions: ReactNode };
  }>;
  /**
   * Padrões para o conteúdo do cartão: o Card os aplica com um `KitDefaults`
   * em volta dos filhos, por cima dos de fora. Vence o `defaults` da chave
   * `Card` dos padrões (substitui, não soma).
   */
  defaults?: KitDefaults;
}

/**
 * As props do Card que aceitam valor por breakpoint. `variant` recebendo
 * objeto gera `console.error` em dev e fica no padrão.
 */
export const cardResponsiveProps = ["density", "layout"] as const;

// Com `density`, o padding lê a variável daquela densidade; a raiz repete o
// valor em `--density-block-padding` para a mídia de ponta a ponta (e quem
// mais a ler dentro do cartão) seguir o mesmo padding, não o do ancestral. O
// `inherit` (a densidade da subárvore num breakpoint) devolve a variável à do
// ancestral; na base, sem densidade, não há o que repetir.
const cardDensityVarTables: ResponsiveTables<DensityStep> = {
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
const cardFlowTables: ResponsiveTables<CardLayout> = {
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
const cardMediaTables: ResponsiveTables<CardLayout> = {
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
const cardActionsTables: ResponsiveTables<CardLayout> = {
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
function warnLinkWithoutTitle() {
  warnOnce(
    "Card: `href` sem `title` não desenha o link (ele fica no título e é nomeado por ele). Passe o `title`.",
  );
}

// O padding da densidade e a variável que a mídia lê, por breakpoint.
function useCardDensity(density: Responsive<KitDensity> | undefined): string {
  const padding = useDensityClass(density, "block", "Card.density");
  const blockVar = useResponsiveClasses<DensityStep>(
    density,
    cardDensityVarTables,
    "inherit",
    "Card.density",
  );
  return cn(padding, blockVar);
}

function cardSurface(variant: CardVariant, interactive: boolean): string {
  if (variant === "tonal")
    return cn(
      surfaceProps("tonal", "neutral", { interactive }).className,
      // Os filhos leem o tonal neutro um degrau acima: o chip e o avatar
      // tonais não somem no fundo do cartão.
      "[--surface:var(--secondary)] *:[--secondary:var(--secondary-raised)]",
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

// O raio do quadro menos o fio de 1px: a mídia e a camada da barra encostam na
// borda de dentro, e o raio aninhado acompanha a curva do quadro.
const innerRadius = "rounded-[calc(var(--radius-xl)-1px)]";

// As variáveis que as tabelas da mídia leem: no quadro, a mídia sangra o
// padding e repete o raio de dentro só do lado da borda; sem quadro (`plain`),
// não sangra e fica arredondada nos quatro cantos.
const framedMediaVars =
  "[--card-bleed:var(--density-block-padding)] [--card-media-radius:calc(var(--radius-xl)-1px)] [--card-media-inner-radius:0px]";
const plainMediaVars =
  "[--card-bleed:0px] [--card-media-radius:var(--radius-xl)] [--card-media-inner-radius:var(--radius-xl)]";

// Se a parte tem o que desenhar: a lista (`children` com vários filhos) conta
// só pelos filhos que desenham, para dois condicionais falsos não abrirem uma
// caixa vazia (e um espaço a mais na coluna).
function drawsSomething(node: ReactNode): boolean {
  return Array.isArray(node) ? Children.toArray(node).length > 0 : hasContent(node);
}

// O conteúdo padrão do cabeçalho: ícone, título e apoio e, com
// `headerActions`, as ações ao lado. `raised` põe as ações acima do link
// esticado do cartão clicável.
function CardHeaderContent({
  texts,
  prependIcon,
  headerActions,
  raised,
  classNames,
}: {
  texts: ReactNode;
  prependIcon: ReactNode;
  headerActions: ReactNode;
  raised: boolean;
  classNames?: ClassNames<CardPart>;
}) {
  const icon = prependIcon != null && (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-md [&_svg:not([class*='size-'])]:size-5",
        surfaceProps("tonal", "primary", { interactive: false }).className,
        classNames?.prependIcon,
      )}
    >
      {prependIcon}
    </span>
  );
  const textBlock = <div className="flex min-w-0 flex-col gap-1">{texts}</div>;
  const lead = icon ? (
    <div className="flex min-w-0 items-start gap-3">
      {icon}
      {textBlock}
    </div>
  ) : (
    textBlock
  );
  if (headerActions == null) return icon ? lead : texts;
  return (
    <>
      {lead}
      <div
        className={cn(
          "flex shrink-0 items-center gap-2",
          raised && "relative z-1",
          classNames?.headerActions,
        )}
      >
        {/* A caixa das ações tem o tamanho delas: a `ActionBar` aqui se
            veria sempre estreita e recolheria. A prop da instância vence. */}
        <KitDefaults value={headerActionsDefaults}>{headerActions}</KitDefaults>
      </div>
    </>
  );
}

/**
 * Superfície de quadro: cartão de resumo, grupo de campos, bloco de detalhe.
 * Raio do papel quadro (`xl`), fio de 1px no `outlined` e área de mídia,
 * título, conteúdo e ações. Com `headingLevel`, vira a seção da página
 * (`region` nomeada pelo título); com `variant="plain"`, é a seção sem quadro.
 *
 * A mídia de ponta a ponta vai em `media`: a margem negativa e o raio do lado
 * da borda ficam no kit, em qualquer densidade. Peça encostada no padding
 * (bloco de código, imagem dentro do conteúdo) segue a regra do raio aninhado
 * do DESIGN.md: o raio do quadro menos o padding da densidade, em `calc()`
 * sobre os tokens (`--density-block-padding`).
 *
 * `layout="horizontal"` põe a mídia à esquerda, cabeçalho e corpo no centro e
 * as ações à direita, uma embaixo da outra; por breakpoint
 * (`{ base: "vertical", md: "horizontal" }`), o cartão empilha no estreito.
 *
 * É um esqueleto: `slots` troca o conteúdo de uma região (`media`, `header`,
 * `title`, `body`, `actions`) e mantém a caixa dela no layout.
 *
 * Com `href`, o cartão inteiro é um link só, no título; com `loading`, uma
 * barra indeterminada corre no topo.
 *
 * Quadro dentro de quadro não: a peça do kit que abriria o próprio cartão
 * (os filtros da tabela) sabe, pelo contexto (`useInsideCard`), que já está
 * num, e vira faixa separada por fio.
 *
 * Com `breakpointsOf="container"`, o cartão é contêiner de breakpoint: o
 * `layout`, o `hide` do conteúdo e os valores por breakpoint do conteúdo
 * seguem a largura dele (só quando a largura vem do pai; ver a prop). Sem a
 * prop, seguem o escopo de fora (a tela, ou o painel, drawer ou diálogo em
 * volta).
 *
 * `variant`, `density`, `layout`, `defaults` e `slots` aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `Card`; a `global` alcança a
 * densidade e as variantes `outlined`, `flat`, `tonal` e `plain`). Na mesma
 * chave, `className` e `classNames` somam às da instância.
 *
 * @example
 * <Card media={<img src={foto} alt="" />} title="Caneca 350 ml" href="/produtos/caneca" />
 */
export function Card(allProps: CardProps) {
  const {
    variant: variantProp,
    density,
    layout = "vertical",
    title,
    subtitle,
    headingLevel,
    headerActions,
    actions,
    children,
    media,
    href,
    loading = false,
    prependIcon,
    className,
    classNames,
    slots,
    slotProps,
    defaults,
    breakpointsOf,
    ...rest
  } = useKitDefaults("Card", allProps, { density: SUBTREE_DENSITY, layout: "vertical" });
  const variant =
    withoutBreakpoints(variantProp, "Card.variant", cardResponsiveProps) ?? "outlined";
  const densityClassName = useCardDensity(density);
  const { linkRenderer: renderLink } = useKit();
  const headingId = useId();
  // Com o opt-in, a raiz é o contêiner do escopo, com o `ref` de quem usa no
  // mesmo nó; sem ele, o `ref` vai direto (nada de estado a mais).
  const [element, setElement] = useScopeElement(rest.ref);
  const titleText = renderSlot(slots?.title, { title }, () => title);
  const hasTitle = hasContent(titleText);
  if (href !== undefined && !hasTitle) warnLinkWithoutTitle();
  const linked = href !== undefined && hasTitle;
  const framed = variant !== "plain";
  const hasHeader = hasTitle || subtitle != null || headerActions != null || prependIcon != null;
  const Root = headingLevel ? "section" : "div";
  const Title = headingLevel ? headingTag(headingLevel) : "div";
  const titleContent = linked
    ? renderLink(href, titleText, {
        "data-slot": "card-link",
        // O `after` estica o link sobre o cartão; o foco desenha o anel na raiz.
        // Sem superfície (`plain`), o hover sublinha o título.
        className: cn(
          "outline-none after:absolute after:inset-0",
          !framed && "underline-offset-4 hover:underline",
        ),
      })
    : titleText;
  const texts = (
    <>
      {hasTitle && (
        <Title
          id={headingLevel ? headingId : undefined}
          className={cn(
            "text-title text-balance [overflow-wrap:anywhere]",
            headingLevel && "text-foreground",
            classNames?.title,
          )}
        >
          {titleContent}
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
  const headerSlot = slots?.header;
  const header =
    headerSlot !== undefined || hasHeader
      ? renderSlot(headerSlot, { title, subtitle }, () => (
          <CardHeaderContent
            texts={texts}
            prependIcon={prependIcon}
            headerActions={headerActions}
            raised={linked}
            classNames={classNames}
          />
        ))
      : null;
  // A linha com as ações do cabeçalho vale para o conteúdo padrão (também
  // quando o slot o embrulha); o slot em nó troca tudo e fica na coluna.
  const headerRow =
    headerActions != null && (headerSlot === undefined || typeof headerSlot === "function");
  const mediaContent = renderSlot(slots?.media, { media }, () => media);
  const footer = renderSlot(slots?.actions, { actions }, () => actions);
  // Padrões do conteúdo: só envolve os filhos quando há `defaults` (prop ou chave).
  const body = renderSlot(slots?.body, { children }, () =>
    defaults ? <KitDefaults value={defaults}>{children}</KitDefaults> : children,
  );
  return (
    <CardScope breakpointsOf={breakpointsOf} element={element}>
      <CardLayoutState layout={layout}>
        {(resolved) => (
          <Root
            {...rest}
            // A raiz é `section` ou `div`; o JSX pede o `ref` do `div`, e o de
            // `HTMLElement` (o tipo público) serve aos dois.
            ref={(breakpointsOf === "container" ? setElement : rest.ref) as Ref<HTMLDivElement>}
            data-slot="card"
            data-variant={variant}
            data-layout={resolved.layout}
            data-loading={loading || undefined}
            aria-labelledby={headingLevel && hasTitle ? headingId : rest["aria-labelledby"]}
            aria-busy={loading || rest["aria-busy"] || undefined}
            className={cn(
              "flex min-w-0 flex-col gap-4",
              // O cartão é o contêiner dos breakpoints do conteúdo (`@kit-md:`).
              breakpointsOf === "container" && "@container",
              framed && "rounded-xl border border-transparent",
              framed && densityClassName,
              (linked || loading) && "relative",
              linked && "has-[[data-slot=card-link]:focus-visible]:focus-outline",
              linked && framed && "transition-colors",
              // Sem quadro, o anel ganha o raio do kit (o afastamento é o do utilitário).
              linked && !framed && "rounded-xl",
              cardSurface(variant, linked),
              className,
            )}
          >
            {/* No `vertical`, as duas caixas são `contents` e as partes ficam
                na coluna da raiz; no `horizontal`, a de fora é a linha e a de
                dentro, a coluna do centro. */}
            <div className={cn("min-w-0 flex-1 items-stretch gap-4", resolved.flow)}>
              {drawsSomething(mediaContent) && (
                <div
                  className={cn(
                    "shrink-0 overflow-hidden *:block *:w-full",
                    framed ? framedMediaVars : plainMediaVars,
                    resolved.media,
                    classNames?.media,
                  )}
                >
                  {mediaContent}
                </div>
              )}
              {/* No `horizontal`, o centro e as ações dividem uma caixa que
                  quebra linha: o centro pede ao menos 14rem e, sem largura
                  para ele e as ações lado a lado, as ações descem para baixo
                  dele, e a mídia segue com a altura do cartão. */}
              <div className={cn("min-w-0 flex-1 flex-wrap items-stretch gap-4", resolved.flow)}>
                <div className={cn("min-w-0 flex-[999_1_14rem] flex-col gap-4", resolved.flow)}>
                  {drawsSomething(header) && (
                    <div
                      className={cn(
                        headerRow
                          ? "flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
                          : "flex min-w-0 flex-col gap-1",
                        classNames?.header,
                      )}
                    >
                      {header}
                    </div>
                  )}
                  {drawsSomething(body) && (
                    // A caixa vazia (filho que devolve `null`) some: não abre o vão do `gap`.
                    <div
                      className={cn("flex min-w-0 flex-col gap-4 empty:hidden", classNames?.body)}
                    >
                      {/* O `plain` não é quadro: não marca a árvore como "dentro de um cartão". */}
                      {framed ? (
                        <InsideCardContext.Provider value>{body}</InsideCardContext.Provider>
                      ) : (
                        body
                      )}
                    </div>
                  )}
                </div>
                {drawsSomething(footer) && (
                  <div
                    className={cn(
                      "flex shrink-0 gap-2",
                      resolved.actions,
                      linked && "relative z-1",
                      classNames?.actions,
                    )}
                  >
                    {footer}
                  </div>
                )}
              </div>
            </div>
            {loading && (
              <CardLoader
                framed={framed}
                className={classNames?.loader}
                progressProps={slotProps?.progress}
              />
            )}
          </Root>
        )}
      </CardLayoutState>
    </CardScope>
  );
}

// A camada recorta a barra na curva do quadro e não toma o clique.
function CardLoader({
  framed,
  className,
  progressProps,
}: {
  framed: boolean;
  className?: string;
  progressProps?: Partial<CardSlotProps["progress"]>;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        framed && innerRadius,
        className,
      )}
    >
      <Progress
        {...mergeSlotProps<CardSlotProps["progress"]>(
          { size: "sm", className: "gap-0", classNames: { track: "rounded-none" } },
          progressProps,
        )}
      />
    </div>
  );
}

interface CardLayoutResolved {
  /** O layout em vigor, para o `data-layout`. */
  layout: CardLayout;
  /** O `display` das duas caixas do layout. */
  flow: string;
  media: string;
  actions: string;
}

// O layout no escopo do cartão (montado dentro do `CardScope`): as classes por
// breakpoint (tela ou contêiner, como o conteúdo) e o valor em vigor por JS,
// só para o `data-layout`. O desenho não espera o JS: no servidor já sai certo.
function CardLayoutState({
  layout,
  children,
}: {
  layout: Responsive<CardLayout>;
  children: (resolved: CardLayoutResolved) => ReactNode;
}) {
  const label = "Card.layout";
  const current =
    useResponsiveValue<CardLayout>(layout, { fallback: "vertical", label }) ?? "vertical";
  const flow = useResponsiveClasses(layout, cardFlowTables, "vertical", label);
  const media = useResponsiveClasses(layout, cardMediaTables, "vertical", label);
  const actions = useResponsiveClasses(layout, cardActionsTables, "vertical", label);
  return children({ layout: current, flow, media, actions });
}

// O escopo de breakpoint do cartão e do conteúdo: sem `breakpointsOf`, o de
// fora repassado (escopo e elemento do pai); com ele, o contêiner do cartão ou
// a tela. O provider fica sempre montado: trocar a prop não remonta o conteúdo.
function CardScope({
  breakpointsOf,
  element,
  children,
}: {
  breakpointsOf: CardProps["breakpointsOf"];
  element: HTMLElement | null;
  children: ReactNode;
}) {
  const outerScope = useResponsiveScope();
  const outerContainer = useResponsiveScopeContainer();
  const inherit = breakpointsOf === undefined;
  return (
    <ResponsiveScopeProvider
      scope={inherit ? outerScope : breakpointsOf}
      container={inherit ? outerContainer : element}
    >
      {children}
    </ResponsiveScopeProvider>
  );
}
