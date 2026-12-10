import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type MouseEventHandler,
} from "react";
import type { FieldValues } from "react-hook-form";

import { Card, type CardProps } from "../content/card/card";
import type { ChipProps, ChipVariant } from "../content/chip/chip";
import type { ButtonProps } from "../actions/button/button";
import { useInsideCard } from "../content/card/card-context";
import type { FieldConfig } from "../form/field-types";
import { filtersSignature, isEmptyFilter } from "../../lib/collection";
import { useKit } from "../../lib/kit-provider";
import { cn } from "../../lib/utils";
import { useKitDefaults, type KitCommonProps } from "../../lib/kit-defaults";
import { SUBTREE_DENSITY } from "../../lib/use-density-class";
import {
  mergeSlotProps,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../lib/customization";
import { containerBreakpointPx, type KitBreakpoint, type Responsive } from "../../lib/breakpoints";
import { gridColumnsClass } from "../../lib/grid-columns";
import { contentWidth, hasBox, useElementMeasure } from "../../lib/resize-store";
import { useControllableState } from "../../lib/use-controllable-state";
import {
  TableFiltersPanel,
  type TableFiltersDialogProps,
  type TableFiltersPanelSlots,
} from "./table-filters-panel";
import { AppliedFilters } from "./table-filters-applied";
import { DraftField, LiveFilter } from "./table-filters-fields";

export type { TableFiltersDialogProps };

/**
 * Campo de filtro: o mesmo `FieldConfig` do formulário, com rótulo em texto.
 * O rótulo vira o texto da pílula aplicada e o nome acessível do botão que a
 * remove, então não aceita componente. Também não aceita controle próprio
 * (`component`): o filtro desenha o controle do `type`.
 */
export type FilterFieldConfig<V extends FieldValues = FieldValues> = FieldConfig<V> & {
  label: string;
  component?: never;
  customErrorHandling?: never;
  /**
   * No modo painel (`collapse`), o campo fica à vista na barra, ao lado do
   * botão "Filtros", e aplica como na grade (o texto, depois da pausa). Na
   * grade, não muda nada.
   */
  inline?: boolean;
};

/**
 * As subpeças do kit que os filtros desenham, para o `slotProps`. Somam ao que
 * a peça passa por dentro e vencem os padrões da chave da subpeça.
 *
 * @example
 * slotProps={{ dialog: { size: "md" }, card: { className: "shadow-sm" } }}
 */
export interface TableFiltersSlotProps {
  /**
   * O cartão próprio dos filtros: `variant`, `density`, `className` e
   * `classNames` (as partes do `Card`). Vence o `variant` e o `density` da
   * peça. Dentro de um `Card` não há cartão próprio: ignorado.
   */
  card: Pick<CardProps, "variant" | "density" | "className" | "classNames">;
  /**
   * O painel do modo `collapse` (o `Dialog` aberto pelo botão "Filtros"):
   * `size`, `mobile`, `fullscreen`, `className` e `classNames` (as partes do
   * `Dialog`). O título, o corpo e as ações seguem do kit.
   */
  dialog: TableFiltersDialogProps;
  /**
   * Cada pílula de filtro aplicado: `variant`, `color`, `density`, `className`
   * e `classNames` (as partes do `Chip`). Vence o ajuste do quadro tonal.
   */
  chip: Pick<ChipProps, "color" | "density" | "className" | "classNames"> & {
    /** O estilo da pílula; `plain` não vale no chip estático. */
    variant?: Exclude<ChipVariant, "plain">;
  };
  /**
   * O botão "Limpar filtros" (base `plain` e `neutral`): `variant`, `color`,
   * `className` e `classNames` (as partes do `Button`).
   */
  clearButton: Pick<ButtonProps, "variant" | "color" | "className" | "classNames">;
}

export interface TableFiltersProps<V extends FieldValues>
  extends
    Omit<ComponentProps<"div">, "className" | "children" | "onChange" | "defaultValue">,
    KitCommonProps {
  /** Os mesmos campos do `FormBuilder`; o `name` é a chave do filtro. */
  fields: readonly FilterFieldConfig<V>[];
  /**
   * Filtros aplicados (controlado, com `onChange`): cada chave preenchida vira
   * uma pílula. Sem ele, os filtros ficam aqui dentro (`defaultValues`).
   */
  values?: Partial<V>;
  /** Filtros iniciais sem controlar. Mudar depois de montar não tem efeito. */
  defaultValues?: Partial<V>;
  /** Recebe os filtros inteiros, sem as chaves vazias, a cada troca. */
  onChange?: (values: Partial<V>) => void;
  /**
   * Mostra "Limpar filtros" ao lado das pílulas. A `DataTable` desliga quando
   * o vazio por filtro já oferece o mesmo botão.
   */
  showClearAll?: boolean;
  /**
   * Superfície do cartão próprio dos filtros (`outlined`, o padrão, `flat` ou
   * `tonal`). Dentro de um `Card` não há cartão próprio: ignorada.
   */
  variant?: CardProps["variant"];
  /**
   * Espaçamento interno do cartão próprio; dentro de um `Card`, ignorado.
   * Aceita valor por breakpoint, como o do `Card` (`{ base: "compact", md:
   * "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular
   * volta ao padrão.
   */
  density?: CardProps["density"];
  /**
   * Quando os campos vão para um painel (o botão "Filtros" abre um Dialog,
   * bottom sheet no celular), pela largura do **contêiner** dos filtros (a
   * área de dentro do cartão, não a tela): abaixo de um número de px (`480`,
   * o padrão), abaixo de um breakpoint do kit (`"md"`: 48rem de contêiner), sempre
   * (`"always"`) ou nunca (`false`). Os campos `inline` ficam na barra, à
   * vista. Antes da primeira medida (servidor, primeira pintura), vale a
   * grade.
   */
  collapse?: KitBreakpoint | number | "always" | false;
  /**
   * Colunas da grade por largura do **contêiner** dos filtros, nos breakpoints do
   * kit (sm 640px, md 768px, lg 1024px, xl 1280px). Padrão:
   * `{ base: 1, sm: 2, md: 4 }` (uma coluna, duas a partir de 640px e quatro
   * a partir de 768px de contêiner). Sempre da largura dos filtros, em
   * qualquer escopo. `{ mobile: v }` é o aparelho: vale com a tela abaixo do
   * breakpoint de celular do provider (`max-md:`); fora dele, o padrão em
   * vigor pela largura dos filtros, com os degraus presos à tela
   * (`md:@kit-sm:`). Para trocar por `className`, use a mesma variante.
   */
  fieldColumns?: Responsive<1 | 2 | 3 | 4>;
  /**
   * Conteúdo do modo painel: `button` (o que vai dentro do botão "Filtros";
   * o kit mantém o botão e o `aria-haspopup`; o nome acessível vem do
   * conteúdo do slot) e `panel` (o
   * corpo do Dialog; `renderDefault` desenha os campos empilhados; o kit
   * mantém o título e as ações). Os dois recebem `count`, os filtros do
   * painel aplicados.
   */
  slots?: TableFiltersPanelSlots;
  /**
   * Props das subpeças do kit (`TableFiltersSlotProps`): `card` (o cartão
   * próprio), `dialog` (o painel), `chip` (as pílulas) e `clearButton`. Somam
   * às da peça e vencem os padrões.
   */
  slotProps?: SlotProps<TableFiltersSlotProps>;
  /**
   * Classes da raiz: o cartão, ou a faixa dentro de um `Card` (margem,
   * largura). As props nativas (`ref`, `id`, `data-*`, eventos) também vão
   * para ela.
   */
  className?: string;
  /**
   * Classes por parte (`tableFiltersParts`): `field` (a casa de cada campo
   * na grade e na barra), `chips` (a lista das pílulas aplicadas), `chip`
   * (cada pílula), `clear` (o botão "Limpar filtros") e, no modo painel,
   * `toolbar` (a barra com os campos `inline` e o botão), `button` (o botão
   * "Filtros"), `counter` (o contador no botão) e `panel` (os campos
   * empilhados no Dialog). A parte que não aparece não recebe classe.
   */
  classNames?: ClassNames<TableFiltersPart>;
}

/** As partes do TableFilters que aceitam classe em `classNames`. */
export const tableFiltersParts = [
  "field",
  "chips",
  "chip",
  "clear",
  "toolbar",
  "button",
  "counter",
  "panel",
] as const;
export type TableFiltersPart = (typeof tableFiltersParts)[number];

/**
 * Os atributos `data-*` estáveis do TableFilters (`StateAttribute`). Ficam na
 * área `role="search"` (`data-slot="table-filters"`) dentro do `Card`, não na
 * raiz que recebe `className`, `ref` e as props nativas.
 */
export const tableFiltersStates = [
  {
    part: "root",
    attr: "data-collapsed",
    when: "Os campos estão no painel (`collapse` em vigor): a barra mostra só os campos `inline` e o botão Filtros. Antes da medida e no servidor, vale a grade.",
  },
] as const satisfies readonly StateAttribute<"root" | TableFiltersPart>[];

// Filtro sem valor: some da lista de aplicados e da URL. A regra é a do motor
// de dados, que também o ignora ao filtrar.
export { isEmptyFilter };

/** Tira as chaves vazias. */
export function compactFilters<V extends Record<string, unknown>>(values: V): Partial<V> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => !isEmptyFilter(value)),
  ) as Partial<V>;
}

// As colunas da grade seguem a largura dos filtros (`gridColumnsClass`,
// variantes `@kit-md:`, que seguem o `--container-kit-*` do app).
const defaultFieldColumns: Responsive<1 | 2 | 3 | 4> = { base: 1, sm: 2, md: 4 };

/** As props do TableFilters que aceitam valor por breakpoint. */
export const tableFiltersResponsiveProps = ["density", "fieldColumns"] as const;

/** Largura mínima padrão do contêiner, em px, para os campos ficarem na grade. */
const DEFAULT_COLLAPSE_PX = 480;

/**
 * Se os campos vão para o painel, pela content box de `root` medida na engine
 * de breakpoints (renderiza só quando o lado do limite vira). O hook roda sempre
 * (regra dos hooks); antes da medida, e sem caixa (jsdom), vale a grade.
 */
function useCollapsed(
  root: HTMLElement | null,
  collapse: KitBreakpoint | number | "always" | false,
): boolean {
  const limit =
    typeof collapse === "number"
      ? collapse
      : collapse === "always" || collapse === false
        ? undefined
        : containerBreakpointPx(collapse);
  const narrow = useElementMeasure(
    limit === undefined ? null : root,
    (element, entry) =>
      limit !== undefined && hasBox(element, entry) && contentWidth(element, entry) < limit,
    false,
    [limit],
  );
  if (collapse === "always") return true;
  if (collapse === false) return false;
  return narrow;
}

/**
 * Filtros de uma lista num cartão próprio (o `Card` do kit), com os campos do
 * kit e as pílulas (`Chip` com fechar) do que está aplicado. Cada pílula
 * remove o seu filtro; "Limpar filtros" remove todos. Campo de texto guarda um
 * rascunho local e só aplica depois da pausa. A grade dos campos segue o
 * contêiner (`fieldColumns`): uma coluna, duas a partir de 640px e quatro a
 * partir de 768px de contêiner.
 *
 * Os filtros aplicados ficam no app (`values` + `onChange`) ou aqui dentro
 * (`defaultValues`, com `onChange` só para saber).
 *
 * Com menos de 480px de contêiner (`collapse`, medido na área de dentro do
 * cartão, não na tela), os campos vão para um
 * painel: a barra mostra os campos `inline` e o botão "Filtros", com o
 * contador dos filtros do painel aplicados; o botão abre um Dialog (bottom
 * sheet no celular) cujos campos editam um rascunho, sem aplicar nada até
 * "Aplicar" (ver `TableFiltersPanel`). As pílulas continuam sob a barra, e
 * remover uma aplica na hora.
 *
 * Dentro de um `Card` (a tabela num cartão) os filtros não abrem outro
 * quadro: viram uma faixa separada do que vem abaixo por um fio, sem fundo,
 * raio nem sombra próprios.
 *
 * O cartão dos filtros é um `Card`: sem `variant` e `density`, valem os
 * padrões do `Card` (`KitProvider` e `KitDefaults`, chave `Card`; a `global`
 * só alcança a densidade).
 *
 * Partes (`tableFiltersParts`): `field`, `chips`, `chip`, `clear`, `toolbar`,
 * `button`, `counter` e `panel`; a raiz segue no `className`, e as props
 * nativas vão para ela. As subpeças (`card`, `dialog`) se ajustam por
 * `slotProps` (`TableFiltersSlotProps`). `collapse`,
 * `fieldColumns`, `slots`, `slotProps`, `className` e `classNames` aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `TableFilters`, que também vale
 * para os filtros dentro da `DataTable`); as classes somam às da instância.
 * `classNames.chip` vence o `className` dos padrões do `Chip`.
 *
 * @example
 * <TableFilters fields={orderFilters} onChange={setFilters} />
 */
export function TableFilters<V extends FieldValues>(allProps: TableFiltersProps<V>) {
  const { messages, display } = useKit();
  const {
    fields,
    values,
    defaultValues,
    onChange,
    showClearAll = true,
    variant: ownVariant,
    density: ownDensity,
    collapse = DEFAULT_COLLAPSE_PX,
    fieldColumns = defaultFieldColumns,
    slots,
    slotProps,
    className,
    classNames,
    ...rest
  } = useKitDefaults("TableFilters", allProps, {
    fieldColumns: defaultFieldColumns,
  });
  // A superfície efetiva do cartão decide a pílula abaixo: resolvida aqui, e
  // não só no `Card`, para a pílula saber quando o quadro é tonal.
  const { variant, density } = useKitDefaults(
    "Card",
    {
      variant: slotProps?.card?.variant ?? ownVariant,
      density: slotProps?.card?.density ?? ownDensity,
    },
    { density: SUBTREE_DENSITY },
  );
  const baseId = useId();
  const insideCard = useInsideCard();
  // Ref por estado: a medida do contêiner assina quando o elemento existe.
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const collapsed = useCollapsed(root, collapse);
  const [stored, setStored] = useControllableState<Partial<V>>({
    value: values,
    defaultValue: defaultValues ?? {},
    onChange,
    name: "TableFilters.values",
  });
  const all = fields as readonly FilterFieldConfig[];
  const current = stored as Record<string, unknown>;
  // O texto aplica com atraso: a troca parte dos filtros de agora, não dos da
  // hora em que a tecla foi digitada.
  const latest = useRef(current);
  latest.current = current;

  // Os mesmos filtros num objeto novo não são troca: nada a avisar.
  const apply = (next: Record<string, unknown>) => {
    const compact = compactFilters(next);
    if (filtersSignature(compact) === filtersSignature(compactFilters(latest.current))) return;
    setStored(compact as Partial<V>);
  };
  const setValue = (name: string, value: unknown) => apply({ ...latest.current, [name]: value });
  const idOf = (field: FilterFieldConfig) => `${baseId}-${field.name.replaceAll(".", "-")}`;
  const liveField = (field: FilterFieldConfig, wrapperClassName: string) => (
    <div
      key={field.name}
      data-slot="table-filters-field"
      className={cn("min-w-0", wrapperClassName, classNames?.field)}
    >
      <LiveFilter
        field={field}
        id={idOf(field)}
        value={current[field.name]}
        onApply={(value) => setValue(field.name, value)}
      />
    </div>
  );
  const panelFields = all.filter((field) => !field.inline);

  return (
    <FiltersFrame
      {...rest}
      insideCard={insideCard}
      variant={variant}
      density={density}
      className={className}
      cardProps={slotProps?.card}
    >
      {/* O contêiner é o miolo do cartão: a grade mede a largura que tem de
          fato, dentro ou fora da tabela. */}
      <div
        ref={setRoot}
        data-slot="table-filters"
        data-collapsed={collapsed || undefined}
        className="@container flex flex-col gap-3"
        role="search"
        aria-label={messages.filters}
      >
        {collapsed ? (
          <div
            data-slot="table-filters-toolbar"
            className={cn("flex flex-wrap items-end gap-3", classNames?.toolbar)}
          >
            {all
              .filter((field) => field.inline)
              // Base de 10rem: num contêiner de ~300px (coluna estreita, 390 de
              // tela no cartão) a busca e o botão "Filtros" cabem na mesma linha.
              .map((field) => liveField(field, "flex-1 basis-40"))}
            {panelFields.length > 0 && (
              <TableFiltersPanel
                fields={panelFields}
                values={current}
                count={panelFields.filter((field) => !isEmptyFilter(current[field.name])).length}
                onApply={(draft) => apply({ ...latest.current, ...draft })}
                renderField={(field, value, onDraft) => (
                  <DraftField field={field} id={idOf(field)} value={value} onChange={onDraft} />
                )}
                slots={slots}
                classNames={classNames}
                dialogProps={slotProps?.dialog}
              />
            )}
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-3",
              gridColumnsClass(
                fieldColumns,
                defaultFieldColumns,
                display.mobileBreakpoint,
                "TableFilters.fieldColumns",
              ),
            )}
          >
            {all.map((field) => liveField(field, ""))}
          </div>
        )}
        <AppliedFilters
          fields={all}
          values={current}
          onRemove={(name) => setValue(name, undefined)}
          onClearAll={showClearAll ? () => apply({}) : undefined}
          tonalFrame={variant === "tonal" && !insideCard}
          classNames={classNames}
          slotProps={slotProps}
        />
      </div>
    </FiltersFrame>
  );
}

/** O cartão próprio dos filtros ou, dentro de um `Card`, a faixa com fio embaixo. */
function FiltersFrame({
  insideCard,
  variant,
  density,
  className,
  cardProps,
  children,
  onClick,
  ...rest
}: Omit<ComponentProps<"div">, "className" | "color"> &
  Pick<CardProps, "variant" | "density" | "className"> & {
    insideCard: boolean;
    cardProps?: TableFiltersSlotProps["card"];
  }) {
  if (insideCard) {
    return (
      <div {...rest} onClick={onClick} className={cn("border-b border-border pb-4", className)}>
        {children}
      </div>
    );
  }
  // O que o `slotProps.card` define vence; a classe da raiz soma por último
  // entre as da instância.
  const card = mergeSlotProps<CardFrameProps>({ variant, density, className }, cardProps);
  // O `onClick` do `Card` é o botão esticado do título: o da raiz dos filtros
  // entra na captura (dispara para os mesmos cliques), depois da do app.
  const { onClickCapture } = rest;
  const capture = (event: MouseEvent<HTMLDivElement>) => {
    onClickCapture?.(event);
    onClick?.(event);
  };
  return (
    <Card
      {...rest}
      onClickCapture={onClick ? (capture as MouseEventHandler<HTMLElement>) : onClickCapture}
      {...card}
    >
      {children}
    </Card>
  );
}

type CardFrameProps = Pick<CardProps, "variant" | "density" | "className" | "classNames">;
