import { useEffect, useState, type ComponentProps, type ReactNode } from "react";

import { Button } from "../../actions/button/button";
import type { DensityStep, KitDensity, KitRounded } from "../../../foundations/vocabulary";
import { cn } from "../../../lib/utils";
import {
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { warnOnce } from "../../../lib/dev-warning";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { SUBTREE_DENSITY } from "../../../lib/use-density-class";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { contentWidth, hasBox, useElementMeasure } from "../../../lib/resize-store";
import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "../../../primitives/pagination";

/** O desenho da paginação: ver `PaginationProps.layout`. */
export type PaginationLayout = "numbers" | "arrows" | "edges" | "compact";

export interface PaginationProps extends Omit<ComponentProps<"nav">, "children">, KitCommonProps {
  /**
   * Página atual, a partir de 1 (controlado: quem passa `page` a troca no
   * `onPageChange`). Sem ela, a paginação guarda a página sozinha. Acima de
   * `pageCount`, desenha a última página, sem chamar o `onPageChange`: quem
   * controla corrige o próprio estado quando o total diminui.
   */
  page?: number;
  /** Página inicial sem controlar (padrão 1). */
  defaultPage?: number;
  /** Total de páginas. */
  pageCount: number;
  /** Recebe a página escolhida (a partir de 1), nos dois modos. */
  onPageChange?: (page: number) => void;
  /**
   * Desabilita todos os botões (enquanto a página nova carrega, por exemplo);
   * a página atual segue marcada e anunciada.
   */
  disabled?: boolean;
  /**
   * Altura dos botões a partir de `sm` (640px): `compact` 32px, `default`
   * 36px, `comfortable` 40px. Abaixo de `sm` o alvo de toque fica em 44px.
   * Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore
   * (`data-density` num ancestral, `data-kit-density` do `<html>`; `default`
   * sem nenhum). Aceita valor por breakpoint (`{ base: "compact", lg: "default" }`),
   * resolvido por CSS; com `{ mobile: v }`, acima do celular volta à da subárvore.
   */
  density?: Responsive<KitDensity>;
  /** Raio dos botões, no lugar do raio padrão do botão. */
  rounded?: KitRounded;
  /**
   * O desenho (padrão `numbers`):
   * - `numbers`: janela de números com reticências a partir de `sm` (640px)
   *   de tela, se ela cabe na largura da peça; abaixo disso, ou numa coluna
   *   estreita, só anterior, "Página X de Y" e próxima. Com a janela à vista,
   *   "Página X de Y" fica oculto, mas lido por leitor de tela.
   * - `arrows`: só anterior e próxima; "Página X de Y" fica oculto, mas lido
   *   por leitor de tela (`aria-live`).
   * - `edges`: primeira, anterior, "X de Y", próxima e última.
   * - `compact`: anterior, "Página X de Y" e próxima.
   *
   * Sozinho, só `numbers` muda com a largura. Aceita valor por breakpoint
   * (`{ mobile: "arrows" }`: só as setas no celular e, acima, o padrão), pela
   * tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque
   * troca os botões que existem: no servidor vale o da `base`, e a troca
   * acontece na hidratação. Na DataTable, o rodapé usa a Pagination sem prop
   * própria: o desenho vem dos padrões (`KitDefaults`, chave `Pagination`).
   */
  layout?: Responsive<PaginationLayout>;
  /**
   * Só em `numbers`: primeira e última página (« e ») nas pontas. Seguem a
   * visibilidade dos números: abaixo de `sm` somem com eles.
   */
  showEdges?: boolean;
  /** Páginas de cada lado da atual na janela de `numbers` (padrão 1). */
  siblings?: number;
  /** Páginas coladas em cada ponta da janela de `numbers` (padrão 1). */
  boundaries?: number;
  /** Classes extras na raiz da paginação (o `nav`). */
  className?: string;
  /**
   * Classes por parte (`paginationParts`): `first`, `prev`, `next` e `last`
   * (os botões de seta), `page` (cada número que não é o atual), `current`
   * (só a página atual, no lugar de `page`), `ellipsis` (as reticências) e
   * `summary` (o texto "X de Y"). Em `numbers`, os números, as reticências e
   * as bordas só aparecem a partir de `sm` (640px), quando a janela cabe na
   * peça, e o `summary` no caso contrário (com a janela à vista, ele segue
   * montado como `sr-only`), por classes responsivas do kit: para vencê-las,
   * use a mesma variante (`sm:block` nas partes da janela, `sm:not-sr-only`
   * no `summary`).
   */
  classNames?: ClassNames<PaginationPart>;
  /**
   * Conteúdo do `summary`, em todo desenho (inclusive o `sr-only` de `arrows`
   * e o de `numbers` com a janela à vista); recebe `{ page, pageCount }` e o
   * padrão.
   */
  slots?: Slots<{ summary: { page: number; pageCount: number } }>;
}

/** As partes da Pagination que aceitam classe em `classNames`. */
export const paginationParts = [
  "first",
  "prev",
  "next",
  "last",
  "page",
  "current",
  "ellipsis",
  "summary",
] as const;
export type PaginationPart = (typeof paginationParts)[number];

/** Os atributos `data-*` estáveis da Pagination (`StateAttribute`). */
export const paginationStates = [
  {
    part: "root",
    attr: "data-overflow",
    values: ["none", "collapsed"],
    when: "`collapsed`: em `numbers`, medida a peça, a janela de números não cabe na largura dela e vira o resumo (abaixo de `sm` de tela, o resumo vem pelo CSS e o valor segue `none`). `none`: a janela cabe, ou o `layout` não tem janela.",
  },
] as const satisfies readonly StateAttribute<PaginationPart>[];

export type PageSlot = number | "gap-start" | "gap-end";

function range(from: number, to: number): number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}

/**
 * Páginas a mostrar: as `boundaries` das pontas e a vizinhança da atual
 * (`siblings` de cada lado), com reticências onde há salto. Uma reticência
 * nunca esconde uma página só: ali entra a própria página. Cabendo tudo
 * (`pageCount <= 2 * boundaries + 2 * siblings + 3`), todas aparecem.
 */
export function pageWindow(
  page: number,
  pageCount: number,
  { siblings = 1, boundaries = 1 }: { siblings?: number; boundaries?: number } = {},
): PageSlot[] {
  if (pageCount <= 2 * boundaries + 2 * siblings + 3) return range(1, pageCount);
  const start = Math.max(
    Math.min(page - siblings, pageCount - boundaries - 2 * siblings - 1),
    boundaries + 2,
  );
  const end = Math.min(
    Math.max(page + siblings, boundaries + 2 * siblings + 2),
    pageCount - boundaries - 1,
  );
  return [
    ...range(1, boundaries),
    ...(start > boundaries + 2 ? (["gap-start"] as const) : [boundaries + 1]),
    ...range(start, end),
    ...(end < pageCount - boundaries - 1 ? (["gap-end"] as const) : [pageCount - boundaries]),
    ...range(pageCount - boundaries + 1, pageCount),
  ];
}

// Altura do botão de ícone por densidade, só a partir de `sm`: abaixo, o
// `size-11` do botão mantém o alvo de toque de 44px (a base segue a tela, no
// contêiner também: o alvo é do dedo). Na base, o `default` é o tamanho do
// próprio botão; nos breakpoints, cada densidade escreve a altura de mesa.
// Sem `density` (`inherit`), a altura de mesa lê a variável da subárvore
// (`--density-pagination-size`, 36px no `default`), que segue o `data-density`
// do ancestral e o `data-kit-density` do `<html>`.
const paginationDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "sm:size-(--density-pagination-size)",
      default: "",
      comfortable: "sm:size-10",
      compact: "sm:size-8",
    },
    sm: {
      inherit: "sm:size-(--density-pagination-size)",
      default: "sm:size-9",
      comfortable: "sm:size-10",
      compact: "sm:size-8",
    },
    md: {
      inherit: "md:size-(--density-pagination-size)",
      default: "md:size-9",
      comfortable: "md:size-10",
      compact: "md:size-8",
    },
    lg: {
      inherit: "lg:size-(--density-pagination-size)",
      default: "lg:size-9",
      comfortable: "lg:size-10",
      compact: "lg:size-8",
    },
    xl: {
      inherit: "xl:size-(--density-pagination-size)",
      default: "xl:size-9",
      comfortable: "xl:size-10",
      compact: "xl:size-8",
    },
  },
  container: {
    base: {
      inherit: "sm:size-(--density-pagination-size)",
      default: "",
      comfortable: "sm:size-10",
      compact: "sm:size-8",
    },
    sm: {
      inherit: "@kit-sm:size-(--density-pagination-size)",
      default: "@kit-sm:size-9",
      comfortable: "@kit-sm:size-10",
      compact: "@kit-sm:size-8",
    },
    md: {
      inherit: "@kit-md:size-(--density-pagination-size)",
      default: "@kit-md:size-9",
      comfortable: "@kit-md:size-10",
      compact: "@kit-md:size-8",
    },
    lg: {
      inherit: "@kit-lg:size-(--density-pagination-size)",
      default: "@kit-lg:size-9",
      comfortable: "@kit-lg:size-10",
      compact: "@kit-lg:size-8",
    },
    xl: {
      inherit: "@kit-xl:size-(--density-pagination-size)",
      default: "@kit-xl:size-9",
      comfortable: "@kit-xl:size-10",
      compact: "@kit-xl:size-8",
    },
  },
};

/** As props da Pagination que aceitam valor por breakpoint. */
export const paginationResponsiveProps = ["density", "layout"] as const;

interface StepButtonProps {
  label: string;
  icon: ReactNode;
  disabled: boolean;
  rounded?: KitRounded;
  className?: string;
  onClick: () => void;
}

// Botão de ícone das pontas e das setas.
function StepButton({ label, icon, disabled, rounded, className, onClick }: StepButtonProps) {
  return (
    <Button
      variant="text"
      color="neutral"
      size="icon"
      rounded={rounded}
      aria-label={label}
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {icon}
    </Button>
  );
}

/**
 * Se a janela de `numbers` cabe na `nav`: conta os itens (setas, bordas,
 * números e reticências, todos da largura de um botão de ícone) pela largura
 * medida da seta anterior e pelo `gap` da lista. A `nav` (`w-full min-w-0`)
 * tem a largura que o pai lhe dá: num bloco ou num flex item que pode encolher
 * (como o rodapé da DataTable), a medida é o espaço disponível e trocar a
 * janela pelo resumo não oscila. Num pai do tamanho do conteúdo, a janela
 * sempre cabe. Antes da medida (e no servidor), cabe.
 */
function useWindowFits(nav: HTMLElement | null, item: HTMLElement | null, slots: number) {
  // A largura da seta muda pouco (densidade, fonte): guardada em número.
  const itemWidth = useElementMeasure<number | undefined>(item, measureWidth, undefined);
  // A da `nav` muda a cada pixel ao redimensionar: guarda só se a janela cabe,
  // e a peça renderiza de novo só quando a resposta vira.
  return useElementMeasure<boolean>(
    nav,
    (element, entry) => {
      if (itemWidth === undefined || !item?.parentElement || !hasBox(element, entry)) return true;
      const gap = parseFloat(getComputedStyle(item.parentElement).columnGap) || 0;
      return slots * itemWidth + (slots - 1) * gap <= contentWidth(element, entry) + 0.5;
    },
    true,
    [itemWidth, item, slots],
  );
}

const measureWidth = (element: Element, entry?: ResizeObserverEntry) =>
  hasBox(element, entry) ? contentWidth(element, entry) : undefined;

/**
 * Paginação por botões, em quatro desenhos (`layout`): `numbers` (janela de
 * números, padrão), `arrows`, `edges` e `compact`. Só `numbers` muda por
 * largura: abaixo de `sm` (640px) de tela, ou quando a janela não cabe na
 * largura da peça (uma coluna estreita), cai em anterior, "Página X de Y" e
 * próxima.
 * A janela de `numbers` aceita `siblings` e `boundaries`, e `showEdges` põe
 * primeira e última nas pontas. Sem `page`, guarda a página sozinha
 * (`defaultPage`, padrão 1).
 *
 * @example <Pagination pageCount={12} onPageChange={(page) => load(page)} />
 *
 * `layout`, `showEdges`, `siblings`, `boundaries`, `density`, `rounded`,
 * `className`, `classNames` e `slots` aceitam padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `Pagination`) e somam às da instância. O rodapé da DataTable usa esta peça
 * e só a configura por esses padrões. `density` e `layout` aceitam valor por
 * breakpoint (`paginationResponsiveProps`).
 */
export function Pagination(allProps: PaginationProps) {
  const {
    page: pageProp,
    defaultPage = 1,
    pageCount,
    onPageChange,
    disabled: disabledProp,
    density,
    rounded: roundedProp,
    layout: layoutProp,
    showEdges = false,
    siblings,
    boundaries,
    className,
    classNames,
    slots,
    ...rest
  } = useKitDefaults("Pagination", allProps, { density: SUBTREE_DENSITY, layout: "numbers" });
  // As de valor sem breakpoint: objeto avisa em dev e fica no padrão.
  const accepted = paginationResponsiveProps;
  const disabled = withoutBreakpoints(disabledProp, "Pagination.disabled", accepted) ?? false;
  const rounded = withoutBreakpoints(roundedProp, "Pagination.rounded", accepted);
  // Troca os botões que existem: por JS, com o da `base` no servidor.
  const layout =
    useResponsiveValue<PaginationLayout>(layoutProp ?? "numbers", {
      fallback: "numbers",
      label: "Pagination.layout",
    }) ?? "numbers";
  const sizeClass = useResponsiveClasses(
    density ?? "inherit",
    paginationDensityTables,
    "inherit",
    "Pagination.density",
  );
  const { messages, icons } = useKit();
  const [storedPage, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
    name: "Pagination.page",
  });
  // Com `pageCount` que diminui, desenha a última página que existe; o
  // `onPageChange` só sai de uma ação da pessoa.
  const page = Math.min(storedPage, pageCount);
  // Desabilitada, a página parada é a intenção: não avisa.
  const frozen = pageProp !== undefined && onPageChange === undefined && !disabled;
  useEffect(() => {
    if (frozen) {
      warnOnce(
        "Pagination.page: controlada sem onPageChange, a página não muda ao clicar. Passe onPageChange ou troque page por defaultPage.",
      );
    }
  }, [frozen]);
  const isNumbers = layout === "numbers";
  const hasEdges = layout === "edges" || (isNumbers && showEdges);
  const windowSlots =
    isNumbers && pageCount > 1 ? pageWindow(page, pageCount, { siblings, boundaries }) : [];
  const [prevItem, setPrevItem] = useState<HTMLLIElement | null>(null);
  // A `nav` (avó da seta) sai do item medido: o `ref` da raiz fica com o app.
  const nav = prevItem?.parentElement?.parentElement ?? null;
  // Numa coluna estreita em tela larga, a janela que não cabe cai no resumo,
  // como abaixo de `sm`: a peça segue a própria largura, não só a da tela.
  const fits = useWindowFits(nav, prevItem, windowSlots.length + 2 + (hasEdges ? 2 : 0));
  if (pageCount <= 1) return null;
  const step = (className: string | undefined) => cn(sizeClass, className);
  const isFirst = page <= 1;
  const isLast = page >= pageCount;
  // Os números (e, em `numbers`, as bordas) só a partir de `sm`, e só se a
  // janela cabe; senão, o resumo no lugar deles.
  const windowClass = fits ? "hidden sm:block" : "hidden";
  const edgeItemClass = isNumbers ? windowClass : undefined;
  const summaryText = () =>
    layout === "edges" ? messages.pageOfShort(page, pageCount) : messages.pageOf(page, pageCount);

  return (
    <PaginationRoot
      aria-label={messages.pagination}
      {...rest}
      data-overflow={isNumbers && !fits ? "collapsed" : "none"}
      className={cn("min-w-0", className)}
    >
      {/* As setas ficam sempre nas pontas, na mesma linha: a janela que não cabe
          vira o resumo, e o resumo longo quebra em linhas entre elas. */}
      <PaginationContent className="min-w-0 justify-center">
        {hasEdges && (
          <PaginationItem className={edgeItemClass}>
            <StepButton
              label={messages.firstPage}
              icon={icons.first}
              rounded={rounded}
              className={step(classNames?.first)}
              disabled={disabled || isFirst}
              onClick={() => setPage(1)}
            />
          </PaginationItem>
        )}
        <PaginationItem ref={setPrevItem}>
          <StepButton
            label={messages.previousPage}
            icon={icons.prev}
            rounded={rounded}
            className={step(classNames?.prev)}
            disabled={disabled || isFirst}
            onClick={() => setPage(page - 1)}
          />
        </PaginationItem>
        <PaginationItem
          data-slot="pagination-summary"
          className={cn(summaryClass(layout, fits), classNames?.summary)}
          aria-live="polite"
        >
          {renderSlot(slots?.summary, { page, pageCount }, summaryText)}
        </PaginationItem>
        {isNumbers &&
          windowSlots.map((slot) =>
            typeof slot === "string" ? (
              <PaginationItem key={slot} className={windowClass}>
                {/* Desabilitada, a reticência esmaece com os botões. */}
                <PaginationEllipsis
                  className={cn(disabled && "opacity-55", classNames?.ellipsis)}
                />
              </PaginationItem>
            ) : (
              <PaginationItem key={slot} className={windowClass}>
                <PageNumber
                  value={slot}
                  current={slot === page}
                  rounded={rounded}
                  disabled={disabled}
                  className={cn(sizeClass, slot === page ? classNames?.current : classNames?.page)}
                  onClick={() => setPage(slot)}
                />
              </PaginationItem>
            ),
          )}
        <PaginationItem>
          <StepButton
            label={messages.nextPage}
            icon={icons.next}
            rounded={rounded}
            className={step(classNames?.next)}
            disabled={disabled || isLast}
            onClick={() => setPage(page + 1)}
          />
        </PaginationItem>
        {hasEdges && (
          <PaginationItem className={edgeItemClass}>
            <StepButton
              label={messages.lastPage}
              icon={icons.last}
              rounded={rounded}
              className={step(classNames?.last)}
              disabled={disabled || isLast}
              onClick={() => setPage(pageCount)}
            />
          </PaginationItem>
        )}
      </PaginationContent>
    </PaginationRoot>
  );
}

// O resumo fica sempre montado (é a única região viva): em `arrows`, e em
// `numbers` com a janela à vista, vira `sr-only`, e a posição segue lida e
// anunciada em toda largura.
function summaryClass(layout: PaginationLayout, fits: boolean): string {
  if (layout === "arrows") return "sr-only";
  return cn(
    "min-w-0 px-2 text-center text-ui tabular-nums",
    layout === "numbers" && fits && "sm:sr-only",
  );
}

// Um número da janela: a página atual leva o contorno e o `aria-current`.
function PageNumber({
  value,
  current,
  rounded,
  disabled,
  className,
  onClick,
}: {
  value: number;
  current: boolean;
  rounded: KitRounded | undefined;
  disabled: boolean;
  className: string;
  onClick: () => void;
}) {
  const { messages } = useKit();
  return (
    <Button
      variant={current ? "outlined" : "text"}
      color="neutral"
      size="icon"
      rounded={rounded}
      disabled={disabled}
      aria-label={messages.pageNumber(value)}
      aria-current={current ? "page" : undefined}
      className={cn("tabular-nums", className)}
      onClick={onClick}
    >
      {value}
    </Button>
  );
}
