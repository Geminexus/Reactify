import type { ComponentPropsWithRef, ReactNode } from "react";

import type { Responsive } from "../../../lib/breakpoints";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { gridColumnsClass, type GridColumns } from "../../../lib/grid-columns";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useScopeElement } from "../../../lib/responsive-scope";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { cn } from "../../../lib/utils";
import { densityClass, type KitDensity } from "../../../foundations/vocabulary";
import { Skeleton as SkeletonBlock } from "../../../primitives/skeleton";
import { LoadingRegion } from "../../feedback/skeleton/loading-region";
import {
  iconClass,
  itemClass,
  itemFullWidthClass,
  labelClass,
  layoutClass,
  listClass,
  rootClass,
  valueClass,
  type DescriptionListLayout,
} from "./description-list.styles";

export type { DescriptionListLayout } from "./description-list.styles";

/** Um par da `DescriptionList`: o rótulo (o termo) e o valor (a definição). */
export interface DescriptionListItem {
  /** O nome do dado ("Cliente", "Prazo de entrega"). Texto ou nó (com selo, ênfase). */
  label: ReactNode;
  /**
   * O dado. Texto ou nó (um `Chip` de situação, um link, um `Avatar`). Vazio
   * (`undefined`, `null` ou `""`) aparece como "—" e é lido como sem valor.
   */
  value?: ReactNode;
  /** A chave do par na lista. Padrão: a posição. Passe-a quando a lista muda de ordem. */
  id?: string | number;
  /** Ícone antes do rótulo (`<CalendarIcon aria-hidden />`), de qualquer biblioteca. */
  icon?: ReactNode;
  /** Ocupa a linha inteira da grade, com `columns` acima de 1 (endereço, observação). */
  fullWidth?: boolean;
  /** Classes extras só neste par (o elemento que junta o rótulo e o valor). */
  className?: string;
}

/** Variáveis dos slots `label` e `value` da DescriptionList. */
export interface DescriptionListSlotVars {
  /** O par desenhado. */
  item: DescriptionListItem;
  /** A posição do par na lista, a partir de 0. */
  index: number;
}

/** As partes da DescriptionList que aceitam classe em `classNames`. */
export const descriptionListParts = ["list", "item", "label", "value", "icon"] as const;
export type DescriptionListPart = (typeof descriptionListParts)[number];

/**
 * Os atributos `data-*` estáveis da DescriptionList (`StateAttribute`). São do
 * kit: a peça os escreve por cima dos que vierem nas props.
 */
export const descriptionListStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["inline", "stacked"],
    when: "O layout em vigor: o `layout` resolvido pelo breakpoint da largura da própria lista. No servidor e antes da medida, vale o da `base`.",
  },
  { part: "root", attr: "data-loading", when: "Carregando (`loading`)." },
  { part: "root", attr: "data-empty", when: "Sem pares (`items` vazio), fora do carregando." },
] as const satisfies readonly StateAttribute<DescriptionListPart>[];

/** As props da DescriptionList que aceitam valor por breakpoint. */
export const descriptionListResponsiveProps = ["layout", "columns", "density"] as const;

/** Quantos pares de esqueleto o carregando desenha sem `items`. */
const PLACEHOLDER_ITEMS = 3;

export interface DescriptionListOwnProps extends KitCommonProps {
  /**
   * Os pares, na ordem: `{ label, value }`, com `icon`, `fullWidth`, `id` e
   * `className` opcionais.
   */
  items: readonly DescriptionListItem[];
  /**
   * Como cada par se arruma: `inline`, o rótulo à esquerda e o valor à
   * direita, alinhados entre os pares; `stacked`, o rótulo acima do valor.
   * Aceita valor por breakpoint, da largura da própria lista
   * (`{ base: "stacked", sm: "inline" }`); `mobile` segue a tela.
   *
   * @default "inline"
   */
  layout?: Responsive<DescriptionListLayout>;
  /**
   * Colunas de pares, de 1 a 4, por breakpoint da largura da própria lista
   * (`{ base: 1, md: 2 }`). Um par com `fullWidth` ocupa a linha inteira.
   *
   * @default 1
   */
  columns?: Responsive<GridColumns>;
  /**
   * O respiro de cada par, na escala da linha. Sem ela, segue a densidade da
   * subárvore. Aceita valor por breakpoint, da largura da própria lista.
   */
  density?: Responsive<KitDensity>;
  /**
   * Carregando: o valor de cada par vira esqueleto, numa região que anuncia
   * "Carregando"; os rótulos ficam. Sem `items`, desenha três pares de esqueleto.
   */
  loading?: boolean;
  /** O que mostrar sem pares (`items` vazio), fora do carregando. Padrão: nada. */
  empty?: ReactNode;
  /** Classes extras na raiz (o contêiner da lista). */
  className?: string;
  /**
   * Classes por parte (`descriptionListParts`): `list` (o `dl`, a grade das
   * colunas), `item` (cada par), `label` (o `dt`), `value` (o `dd`) e `icon`
   * (o ícone do rótulo). Para um par só, use o `className` do item.
   */
  classNames?: ClassNames<DescriptionListPart>;
  /**
   * Conteúdo do rótulo e do valor de cada par, em nó ou em função com
   * `renderDefault`; recebem o `item` e o `index`. O kit mantém o `dt` e o
   * `dd` em volta. O `value` não roda com `loading`.
   *
   * @example
   * slots={{ value: ({ item }, renderDefault) => item.id === "total" ? <strong>{renderDefault()}</strong> : renderDefault() }}
   */
  slots?: Slots<{ label: DescriptionListSlotVars; value: DescriptionListSlotVars }>;
}

/**
 * As props da DescriptionList: as próprias mais as nativas do `div` da raiz
 * (`id`, `aria-*`, `data-*`, eventos, `ref`).
 */
export interface DescriptionListProps
  extends
    Omit<ComponentPropsWithRef<"div">, keyof DescriptionListOwnProps | "children">,
    DescriptionListOwnProps {}

/**
 * Pares de rótulo e valor em texto: os dados de um pedido, de um cliente, de
 * uma fatura. É uma lista de definição (`dl`, `dt`, `dd`): o leitor de tela
 * anuncia cada termo com a definição dele.
 *
 * O layout (`inline` ou `stacked`) e as colunas seguem a largura da própria
 * lista, não a da tela: dentro de um cartão estreito ou de um painel, a lista
 * se arruma pelo espaço que tem.
 *
 * Partes (`descriptionListParts`): `list`, `item`, `label`, `value` e `icon`;
 * a raiz segue no `className`. `className`, `classNames`, `slots`, `layout`,
 * `columns` e `density` aceitam padrão pelo `KitDefaults` (chave
 * `DescriptionList`).
 *
 * @example
 * <DescriptionList items={[{ label: "Cliente", value: "Ana Souza" }, { label: "Total", value: "R$ 182,40" }]} />
 */
export function DescriptionList(allProps: DescriptionListProps) {
  const {
    items,
    layout = "inline",
    columns = 1,
    density,
    loading,
    empty,
    className,
    classNames,
    slots,
    ref,
    ...rest
  } = useKitDefaults("DescriptionList", allProps, { layout: "inline", columns: 1 });
  const { messages, display } = useKit();
  const { mobileBreakpoint } = display;
  const [element, setElement] = useScopeElement(ref);
  const label = "DescriptionList.layout";
  const resolvedLayout =
    useResponsiveValue<DescriptionListLayout>(layout, {
      container: element ?? undefined,
      fallback: "inline",
      label,
    }) ?? "inline";

  // A raiz é o contêiner: as classes de breakpoint são sempre as de contêiner.
  const scoped = { scope: "container", mobileBreakpoint } as const;
  const layoutClassName = layoutClass(layout, mobileBreakpoint, label);
  const columnsClass = gridColumnsClass(columns, 1, mobileBreakpoint, "DescriptionList.columns");
  const densityClassName = densityClass(density, "row", {
    ...scoped,
    label: "DescriptionList.density",
  });

  const isEmpty = !loading && items.length === 0;
  if (process.env.NODE_ENV !== "production") warnMissingLabels(items);
  const shown: readonly DescriptionListItem[] =
    loading && items.length === 0 ? placeholderItems : items;

  const list = (
    <dl data-slot="description-list-list" className={cn(listClass, columnsClass, classNames?.list)}>
      {shown.map((item, index) => {
        const vars = { item, index };
        return (
          <div
            key={item.id ?? index}
            data-slot="description-list-item"
            className={cn(
              itemClass,
              layoutClassName,
              densityClassName,
              item.fullWidth && itemFullWidthClass,
              classNames?.item,
              item.className,
            )}
          >
            <dt className={cn(labelClass, classNames?.label)} data-slot="description-list-label">
              {item.icon != null && (
                <span
                  aria-hidden
                  data-slot="description-list-icon"
                  className={cn(iconClass, classNames?.icon)}
                >
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                {item === placeholder ? (
                  <SkeletonBlock className="h-lh w-20 max-w-full" />
                ) : (
                  renderSlot(slots?.label, vars, () => item.label)
                )}
              </span>
            </dt>
            <dd className={cn(valueClass, classNames?.value)} data-slot="description-list-value">
              {loading ? (
                <SkeletonBlock className="h-lh w-32 max-w-full" />
              ) : (
                renderSlot(slots?.value, vars, () =>
                  hasContent(item.value) ? (
                    item.value
                  ) : (
                    <>
                      <span aria-hidden>—</span>
                      <span className="sr-only">{messages.noValue}</span>
                    </>
                  ),
                )
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );

  return (
    <div
      {...rest}
      ref={setElement}
      data-slot="description-list"
      data-layout={resolvedLayout}
      data-loading={loading ? "" : undefined}
      data-empty={isEmpty ? "" : undefined}
      aria-busy={loading || rest["aria-busy"] || undefined}
      className={cn(rootClass, className)}
    >
      {/* Só o anúncio: os rótulos seguem legíveis enquanto os valores carregam. */}
      {loading && <LoadingRegion className="sr-only" />}
      {isEmpty ? empty : list}
    </div>
  );
}

// O par de esqueleto do carregando sem `items`: o rótulo também vira forma.
const placeholder: DescriptionListItem = { label: null };
const placeholderItems: readonly DescriptionListItem[] = Array.from(
  { length: PLACEHOLDER_ITEMS },
  () => placeholder,
);

// Um `dt` vazio não dá nome ao valor no leitor de tela (regra 5).
function warnMissingLabels(items: readonly DescriptionListItem[]) {
  if (items.some((item) => !hasContent(item.label))) {
    warnOnce(
      "DescriptionList: há par sem `label`; o leitor de tela anuncia o valor sem nome. Dê um `label` a cada item.",
    );
  }
}
