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
import { useResponsiveClasses } from "../../../lib/responsive-classes";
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
import {
  cardActionsTables,
  cardColorSurface,
  cardDensityVarTables,
  cardFlowTables,
  cardMediaTables,
  cardSurface,
  framedMediaVars,
  innerRadius,
  plainMediaVars,
} from "./card.styles";

export type CardVariant = "outlined" | "flat" | "tonal" | "plain";

/**
 * A forma do cartão: `vertical` (mídia no topo, cabeçalho, corpo e rodapé
 * empilhados) ou `horizontal` (mídia à esquerda, cabeçalho e corpo no centro e
 * as ações à direita, uma embaixo da outra).
 */
export type CardLayout = "vertical" | "horizontal";

/**
 * O alinhamento do conteúdo: `start` (padrão: à esquerda, o cabeçalho em
 * linha) ou `center` (ícone, título, apoio, conteúdo e ações centrados, em
 * coluna: o cartão de destaque, de pessoa ou de artista).
 */
export type CardAlign = "start" | "center";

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
    attr: "data-color",
    when: "Com `color`: o tom do kit ou a cor livre dada.",
  },
  {
    part: "root",
    attr: "data-align",
    values: ["start", "center"],
    when: "O alinhamento do conteúdo (`align`).",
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
  extends
    Omit<ComponentProps<"section">, "title" | "className" | "children" | "onClick" | "color">,
    KitCommonProps {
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
   * (`--secondary-raised`, e o hover no `--accent-raised`) para não sumir
   * no fundo. `plain`: sem superfície, sem fio e sem padding (seção solta
   * na página).
   *
   * @default "outlined"
   */
  variant?: CardVariant;
  /**
   * Cor da superfície: um tom do kit ou uma cor CSS livre, como no `Chip` e
   * no `Avatar`. No `flat`, o fundo sólido na cor com o texto de contraste
   * (preto ou branco); no `tonal`, o fundo tingido; no `outlined`, o fio e o
   * texto na cor; no `plain`, só o texto. No `flat` e no `tonal`, o texto de
   * apoio segue o do cartão. Sem ela, as superfícies neutras do tema. O AA
   * da cor livre fica com quem a passa.
   *
   * @example
   * <Card variant="flat" color="hsl(250 38% 24%)" title="Nº 1 da semana" />
   */
  color?: KitColor;
  /**
   * Alinhamento do conteúdo: `start` (padrão) ou `center` (cabeçalho em
   * coluna, textos e ações centrados). Sai em `data-align`.
   */
  align?: CardAlign;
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
   * Ação do cartão inteiro na mesma tela (abrir o detalhe, escolher): o
   * título vira um botão que se estica sobre o cartão, como o do `ListItem`
   * (nome acessível é o título, o único elemento focável). As `actions` e o
   * `headerActions` ficam acima dele. Exige `title`; com `href` junto, vale o
   * `href` (aviso em dev). Por isso o `onClick` não chega à raiz.
   *
   * @example
   * <Card title="Pedido 1042" subtitle="3 itens" onClick={() => abrir("1042")} />
   */
  onClick?: () => void;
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

// Uso que não desenha o que a prop pede.
const cardWarnings = {
  hrefWithoutTitle:
    "Card: `href` sem `title` não desenha o link (ele fica no título e é nomeado por ele). Passe o `title`.",
  clickWithoutTitle:
    "Card: `onClick` sem `title` não desenha o botão do cartão (ele fica no título e é nomeado por ele). Passe o `title`.",
  hrefAndClick:
    "Card: `href` e `onClick` juntos; vale o `href` e o `onClick` é ignorado. Escolha um dos dois.",
} as const;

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

// O uso que não desenha o que a prop pede avisa, um aviso por caso.
function warnCardMisuse(href: string | undefined, onClick: unknown, hasTitle: boolean) {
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
function CardTitleAction({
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
  centered,
  classNames,
}: {
  texts: ReactNode;
  prependIcon: ReactNode;
  headerActions: ReactNode;
  raised: boolean;
  centered: boolean;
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
  const textBlock = (
    <div className={cn("flex min-w-0 flex-col gap-1", centered && "items-center")}>{texts}</div>
  );
  const lead = icon ? (
    <div className={cn("flex min-w-0 gap-3", centered ? "flex-col items-center" : "items-start")}>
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
    color,
    align = "start",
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
    onClick,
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
  const headingId = useId();
  // Com o opt-in, a raiz é o contêiner do escopo, com o `ref` de quem usa no
  // mesmo nó; sem ele, o `ref` vai direto (nada de estado a mais).
  const [element, setElement] = useScopeElement(rest.ref);
  const titleText = renderSlot(slots?.title, { title }, () => title);
  const hasTitle = hasContent(titleText);
  warnCardMisuse(href, onClick, hasTitle);
  // O cartão inteiro é a área de clique: o link (`href`, que vence) ou o botão
  // (`onClick`) do título se esticam sobre ele.
  const linked = hasTitle && (href !== undefined || onClick !== undefined);
  const framed = variant !== "plain";
  const centered = align === "center";
  const colored = color === undefined ? undefined : cardColorSurface(variant, color, linked);
  const hasHeader = hasTitle || subtitle != null || headerActions != null || prependIcon != null;
  const Root = headingLevel ? "section" : "div";
  const Title = headingLevel ? headingTag(headingLevel) : "div";
  const titleContent = linked ? (
    <CardTitleAction href={href} onClick={onClick} framed={framed}>
      {titleText}
    </CardTitleAction>
  ) : (
    titleText
  );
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
            centered={centered}
            classNames={classNames}
          />
        ))
      : null;
  // A linha com as ações do cabeçalho vale para o conteúdo padrão (também
  // quando o slot o embrulha); o slot em nó troca tudo e fica na coluna.
  const headerRow =
    !centered &&
    headerActions != null &&
    (headerSlot === undefined || typeof headerSlot === "function");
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
            data-color={color}
            data-align={align}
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
              linked &&
                "has-[[data-slot=card-link]:focus-visible]:focus-outline has-[[data-slot=card-button]:focus-visible]:focus-outline",
              linked && framed && "transition-colors",
              // Sem quadro, o anel ganha o raio do kit (o afastamento é o do utilitário).
              linked && !framed && "rounded-xl",
              colored ? colored.className : cardSurface(variant, linked),
              centered && "text-center",
              className,
            )}
            style={colored?.style ? { ...colored.style, ...rest.style } : rest.style}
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
                        centered && "items-center",
                        centered && headerActions != null && "gap-3",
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
                      // Centrado, as ações ficam no meio em qualquer layout.
                      centered && "justify-center!",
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
