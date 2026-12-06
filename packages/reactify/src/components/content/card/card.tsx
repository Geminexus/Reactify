import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { KitDefaults, useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import {
  ResponsiveScopeProvider,
  useResponsiveScope,
  useResponsiveScopeContainer,
  useScopeElement,
} from "../../../lib/responsive-scope";
import { Progress } from "../../feedback/progress/progress";
import { InsideCardContext } from "./card-context";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import { surfaceProps, type DensityStep, type KitDensity } from "../../../foundations/vocabulary";

export type CardVariant = "outlined" | "flat" | "tonal" | "plain";

// No cabeçalho, a `ActionBar` não recolhe (a caixa mede o conteúdo, não a linha).
const headerActionsDefaults: KitDefaults = { ActionBar: { overflowBelow: false } };

/**
 * As partes internas do cartão, para `classNames`: `media` (a caixa da mídia
 * de ponta a ponta, no topo), `header` (o contêiner do cabeçalho, que guarda
 * ícone, título e linha de apoio e, com `headerActions`, vira a linha com as
 * ações à direita a partir de `sm`), `prependIcon` (a caixa do ícone à frente
 * do título), `title`, `subtitle`, `headerActions` (o contêiner só das ações
 * do cabeçalho, filho direto do `header`), `actions` (o rodapé) e `loader` (a
 * camada da barra de carregamento, no topo).
 */
export const cardParts = [
  "media",
  "header",
  "prependIcon",
  "title",
  "subtitle",
  "headerActions",
  "actions",
  "loader",
] as const;
export type CardPart = (typeof cardParts)[number];

/** Os atributos `data-*` estáveis do Card (`StateAttribute`), na raiz. */
export const cardStates = [
  {
    part: "root",
    attr: "data-loading",
    when: "Carregando (`loading`), com a barra no topo e `aria-busy`.",
  },
] as const satisfies readonly StateAttribute<CardPart>[];

export interface CardProps
  extends Omit<ComponentProps<"div">, "title" | "className" | "children">, KitCommonProps {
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
  /** Ações do cartão, no rodapé, alinhadas ao fim. */
  actions?: ReactNode;
  /** Conteúdo do cartão, entre o cabeçalho e as ações. */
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
   * `title`, `subtitle`, `headerActions`, `actions` e `loader`. Somam às do
   * kit e às dos padrões; no conflito, vence a daqui.
   */
  classNames?: ClassNames<CardPart>;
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
export const cardResponsiveProps = ["density"] as const;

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
      "[--surface:var(--secondary)]",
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

// O raio do quadro menos o fio de 1px: a mídia (no topo) e a camada da barra
// encostam na borda de dentro, e o raio aninhado acompanha a curva do quadro.
const innerRadius = "rounded-[calc(var(--radius-xl)-1px)]";
const innerTopRadius = "rounded-t-[calc(var(--radius-xl)-1px)]";

// O cabeçalho: ícone, título e apoio e, com `headerActions`, a linha com as
// ações à direita a partir de `sm`. `raised` põe as ações acima do link
// esticado do cartão clicável.
function CardHeader({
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
  return (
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
      ) : icon ? (
        lead
      ) : (
        texts
      )}
    </div>
  );
}

/**
 * Superfície de quadro: cartão de resumo, grupo de campos, bloco de detalhe.
 * Raio do papel quadro (`xl`), fio de 1px no `outlined` e área de mídia,
 * título, conteúdo e ações. Com `headingLevel`, vira a seção da página
 * (`region` nomeada pelo título); com `variant="plain"`, é a seção sem quadro.
 *
 * A mídia de ponta a ponta vai em `media`: a margem negativa e o raio do topo
 * ficam no kit, em qualquer densidade. Peça encostada no padding (bloco de
 * código, imagem dentro do conteúdo) segue a regra do raio aninhado do
 * DESIGN.md: o raio do quadro menos o padding da densidade, em `calc()` sobre
 * os tokens (`--density-block-padding`).
 *
 * Com `href`, o cartão inteiro é um link só, no título; com `loading`, uma
 * barra indeterminada corre no topo.
 *
 * Quadro dentro de quadro não: a peça do kit que abriria o próprio cartão
 * (os filtros da tabela) sabe, pelo contexto (`useInsideCard`), que já está
 * num, e vira faixa separada por fio.
 *
 * Com `breakpointsOf="container"`, o cartão é contêiner de breakpoint: o
 * `hide` e os valores por breakpoint do conteúdo seguem a largura dele (só
 * quando a largura vem do pai; ver a prop). Sem a prop, o conteúdo segue o
 * escopo de fora (a tela, ou o painel, drawer ou diálogo em volta).
 *
 * `variant`, `density` e `defaults` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Card`; a `global` alcança a densidade e as variantes
 * `outlined`, `flat`, `tonal` e `plain`). Na mesma chave, `className` e
 * `classNames` somam às da instância.
 *
 * @example
 * <Card media={<img src={foto} alt="" />} title="Caneca 350 ml" href="/produtos/caneca" />
 */
export function Card(allProps: CardProps) {
  const {
    variant: variantProp,
    density,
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
    defaults,
    breakpointsOf,
    ...rest
  } = useKitDefaults("Card", allProps, { density: SUBTREE_DENSITY });
  const variant =
    withoutBreakpoints(variantProp, "Card.variant", cardResponsiveProps) ?? "outlined";
  const densityClassName = useCardDensity(density);
  const { linkRenderer: renderLink } = useKit();
  const headingId = useId();
  // Com o opt-in, a raiz é o contêiner do escopo, com o `ref` de quem usa no
  // mesmo nó; sem ele, o `ref` vai direto (nada de estado a mais).
  const [element, setElement] = useScopeElement(rest.ref);
  if (href !== undefined && title == null) warnLinkWithoutTitle();
  const linked = href !== undefined && title != null;
  const framed = variant !== "plain";
  const hasHeader =
    title != null || subtitle != null || headerActions != null || prependIcon != null;
  const Root = headingLevel ? "section" : "div";
  const Title = headingLevel ? (["h2", "h3", "h4"] as const)[headingLevel - 2] : "div";
  const titleContent = linked
    ? renderLink(href, title, {
        "data-slot": "card-link",
        // O `after` estica o link sobre o cartão; o foco desenha o anel na raiz.
        // Sem superfície (`plain`), o hover sublinha o título.
        className: cn(
          "outline-none after:absolute after:inset-0",
          !framed && "underline-offset-4 hover:underline",
        ),
      })
    : title;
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
  // Padrões do conteúdo: só envolve os filhos quando há `defaults` (prop ou chave).
  const content = defaults ? <KitDefaults value={defaults}>{children}</KitDefaults> : children;
  return (
    <Root
      {...rest}
      ref={breakpointsOf === "container" ? setElement : rest.ref}
      data-slot="card"
      data-variant={variant}
      data-loading={loading || undefined}
      aria-labelledby={headingLevel && title != null ? headingId : rest["aria-labelledby"]}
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
      <CardScope breakpointsOf={breakpointsOf} element={element}>
        {media != null && (
          <div
            className={cn(
              "overflow-hidden *:block *:w-full",
              framed
                ? cn(
                    "-mx-[var(--density-block-padding)] -mt-[var(--density-block-padding)]",
                    innerTopRadius,
                  )
                : "rounded-xl",
              classNames?.media,
            )}
          >
            {media}
          </div>
        )}
        {hasHeader && (
          <CardHeader
            texts={texts}
            prependIcon={prependIcon}
            headerActions={headerActions}
            raised={linked}
            classNames={classNames}
          />
        )}
        {/* O `plain` não é quadro: não marca a árvore como "dentro de um cartão". */}
        {framed ? (
          <InsideCardContext.Provider value>{content}</InsideCardContext.Provider>
        ) : (
          content
        )}
        {actions != null && (
          <div
            className={cn(
              "flex flex-wrap items-center justify-end gap-2",
              linked && "relative z-1",
              classNames?.actions,
            )}
          >
            {actions}
          </div>
        )}
        {loading && (
          // A camada recorta a barra na curva do quadro e não toma o clique.
          <div
            className={cn(
              "pointer-events-none absolute inset-0 overflow-hidden",
              framed && innerRadius,
              classNames?.loader,
            )}
          >
            <Progress size="sm" className="gap-0" classNames={{ track: "rounded-none" }} />
          </div>
        )}
      </CardScope>
    </Root>
  );
}

// O escopo de breakpoint do conteúdo: sem `breakpointsOf`, o de fora repassado
// (escopo e elemento do pai); com ele, o contêiner do cartão ou a tela. O
// provider fica sempre montado: trocar a prop não remonta o conteúdo.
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
