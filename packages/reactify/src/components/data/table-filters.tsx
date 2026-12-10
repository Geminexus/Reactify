import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import type { FieldValues } from "react-hook-form";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "../actions/button/button";
import { Card, type CardProps } from "../content/card/card";
import { useInsideCard } from "../content/card/card-context";
import { Chip } from "../content/chip/chip";
import type { DateRangeValue, FieldConfig, FieldOptionValue } from "../form/field-types";
import { configOptions, findOption, optionText } from "../form/field-options";
import { rendererFor } from "../form/field-registry";
import { noUploads } from "../form/fields/conventional";
import { filtersSignature, isEmptyFilter } from "../../lib/collection";
import { formatDate } from "../../lib/format";
import { listItemPresence } from "../../lib/presence";
import { useKit } from "../../lib/kit-provider";
import type { KitMessages } from "../../lib/messages";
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
   * próprio) e `dialog` (o painel). Somam às da peça e vencem os padrões.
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
 * Os atributos `data-*` estáveis do TableFilters (`StateAttribute`), na área
 * de dentro do cartão (`role="search"`, o `data-slot="table-filters"`).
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

/**
 * Texto do valor aplicado, na língua da tela: rótulo da opção, data como
 * data (o intervalo como "de – até"), o "sim" das mensagens. No autocomplete,
 * o rótulo vem de `resolved` (pedido a `loadOption`); enquanto não chega, o
 * próprio valor.
 */
function valueLabel(
  field: FieldConfig,
  value: unknown,
  resolved: ReadonlyMap<string, string>,
  messages: KitMessages,
  locale: string,
): string {
  const date = (raw: unknown) => formatDate(raw, "date", locale) ?? String(raw);
  if (field.type === "date" && field.range && isDateRange(value)) {
    return messages.dateRange(date(value.from), date(value.to));
  }
  if (field.type === "date") return date(value);
  const options =
    (field.type === "select" || field.type === "radio" || field.type === "autocomplete") &&
    field.options
      ? configOptions({ ...field, options: field.options }, "TableFilters", field.name)
      : undefined;
  const label = (raw: unknown) => {
    const option = options && findOption(options, raw);
    return option ? optionText(option, `TableFilters "${field.name}"`) : undefined;
  };
  const text = (raw: unknown) =>
    label(raw) ??
    (field.type === "autocomplete" && isOptionValue(raw)
      ? resolved.get(labelKey(field.name, raw))
      : undefined) ??
    String(raw);
  if (Array.isArray(value)) return value.map(text).join(", ");
  if (value === true) return messages.yes;
  if (value instanceof Date) return date(value);
  return text(value);
}

function isDateRange(value: unknown): value is DateRangeValue {
  return (
    typeof value === "object" &&
    value !== null &&
    "from" in value &&
    "to" in value &&
    value.from instanceof Date &&
    value.to instanceof Date
  );
}

// Em JSON, o texto "42" e o número 42 dão chaves diferentes.
function labelKey(name: string, value: FieldOptionValue): string {
  return `${name}\u0000${JSON.stringify(value)}`;
}

function isOptionValue(value: unknown): value is FieldOptionValue {
  return typeof value === "string" || typeof value === "number";
}

/**
 * Rótulos dos valores de autocomplete aplicados, pedidos a `loadOption` uma
 * vez por valor (a pílula não mostra o id cru quando a busca sabe o nome).
 */
function useAutocompleteLabels(
  fields: readonly FieldConfig[],
  values: Record<string, unknown>,
): ReadonlyMap<string, string> {
  const [labels, setLabels] = useState<ReadonlyMap<string, string>>(new Map());
  const asked = useRef(new Set<string>());
  const pending = fields.flatMap((field) => {
    if (field.type !== "autocomplete" || !field.loadOption) return [];
    const { loadOption } = field;
    const raw = values[field.name];
    // Com `multiple`, cada valor da lista pede o próprio rótulo.
    const chosen = (Array.isArray(raw) ? raw : [raw]).filter(isOptionValue);
    return chosen.map((value) => ({
      key: labelKey(field.name, value),
      name: field.name,
      value,
      loadOption,
    }));
  });
  const pendingKeys = pending.map((item) => item.key).join("\n");

  useEffect(() => {
    for (const { key, name, value, loadOption } of pending) {
      if (asked.current.has(key)) continue;
      asked.current.add(key);
      loadOption(value).then(
        (option) => {
          if (!option) return;
          const text = optionText(option, `TableFilters "${name}"`);
          setLabels((previous) => new Map(previous).set(key, text));
        },
        // Sem rótulo, a pílula mostra o valor; o erro não derruba a lista.
        (error: unknown) => console.error("Falha ao buscar o rótulo do filtro.", error),
      );
    }
    // Sem cancelamento: cada valor é pedido uma vez só (`asked`), e o rótulo
    // que chega depois continua valendo se o filtro voltar.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as chaves resumem `pending`.
  }, [pendingKeys]);

  return labels;
}

/** Pausa na digitação antes de um filtro de texto valer (cada valor vira URL e query). */
export const TEXT_FILTER_DELAY_MS = 300;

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
        />
      </div>
    </FiltersFrame>
  );
}

/**
 * As pílulas dos filtros aplicados, cada uma com o fechar que remove o seu
 * filtro na hora, e o "Limpar filtros" (com `onClearAll`).
 */
function AppliedFilters({
  fields,
  values,
  onRemove,
  onClearAll,
  tonalFrame,
  classNames,
}: {
  fields: readonly FilterFieldConfig[];
  values: Record<string, unknown>;
  onRemove: (name: string) => void;
  onClearAll?: () => void;
  /** O quadro é tonal (papel batido): a pílula tonal sumiria no fundo. */
  tonalFrame: boolean;
  classNames?: ClassNames<TableFiltersPart>;
}) {
  const { messages, locale } = useKit();
  const applied = fields.filter((field) => !isEmptyFilter(values[field.name]));
  const resolved = useAutocompleteLabels(applied, values);
  return (
    // A pílula aplicada entra e a removida sai; a faixa inteira entra com o
    // primeiro filtro e sai com o último.
    <AnimatePresence initial={false}>
      {applied.length > 0 && (
        <motion.ul
          key="applied"
          {...listItemPresence({ layout: false })}
          aria-label={messages.appliedFilters}
          data-slot="table-filters-chips"
          className={cn("flex flex-wrap items-center gap-2", classNames?.chips)}
        >
          <AnimatePresence initial={false}>
            {applied.map((field) => {
              const text = `${field.label}: ${valueLabel(field, values[field.name], resolved, messages, locale)}`;
              return (
                <motion.li key={field.name} {...listItemPresence()} className="min-w-0">
                  <Chip
                    // No quadro tonal a pílula vira folha (`card`) com fio.
                    {...(tonalFrame && { variant: "outlined" })}
                    className={cn(tonalFrame && "bg-card", classNames?.chip)}
                    closable
                    closeLabel={messages.removeFilter(field.label)}
                    onClose={() => onRemove(field.name)}
                  >
                    {text}
                  </Chip>
                </motion.li>
              );
            })}
          </AnimatePresence>
          {onClearAll && (
            <motion.li layout="position" transition={listItemPresence().transition}>
              <Button
                variant="plain"
                color="neutral"
                className={classNames?.clear}
                onClick={onClearAll}
              >
                {messages.clearFilters}
              </Button>
            </motion.li>
          )}
        </motion.ul>
      )}
    </AnimatePresence>
  );
}

/** Data em digitação chega como `Date` inválido; não vale como filtro. */
function isInvalidDate(value: unknown): boolean {
  return value instanceof Date && Number.isNaN(value.getTime());
}

/** Campo que aplica sozinho (grade e barra): texto depois da pausa, o resto na hora. */
function LiveFilter({
  field,
  id,
  value,
  onApply,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onApply: (value: unknown) => void;
}) {
  if (field.type === "text") {
    return <DraftTextFilter field={field} id={id} value={value} onCommit={onApply} />;
  }
  return (
    <FilterField
      field={field}
      id={id}
      value={value}
      onChange={(next) => {
        // No formulário, quem barra a data incompleta é o schema. Aqui não há
        // schema: o filtro anterior fica até a data valer. Não vira vazio,
        // senão o campo apagaria o texto que está sendo digitado.
        if (isInvalidDate(next)) return;
        onApply(next);
      }}
    />
  );
}

/**
 * Campo do painel: edita o rascunho a cada mudança, sem pausa (nada se
 * aplica antes do "Aplicar"). Texto vazio é `""`, não `undefined`, para o
 * campo seguir controlado depois do "Limpar".
 */
function DraftField({
  field,
  id,
  value,
  onChange,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  return (
    <FilterField
      field={field}
      id={id}
      value={field.type === "text" && value === undefined ? "" : value}
      onChange={(next) => {
        if (isInvalidDate(next)) return;
        onChange(next);
      }}
    />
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
  ...rest
}: Omit<ComponentProps<"div">, "className"> &
  Pick<CardProps, "variant" | "density" | "className"> & {
    insideCard: boolean;
    cardProps?: TableFiltersSlotProps["card"];
  }) {
  if (insideCard) {
    return (
      <div {...rest} className={cn("border-b border-border pb-4", className)}>
        {children}
      </div>
    );
  }
  // O que o `slotProps.card` define vence; a classe da raiz soma por último
  // entre as da instância.
  const card = mergeSlotProps<CardFrameProps>({ variant, density, className }, cardProps);
  return (
    <Card {...rest} {...card}>
      {children}
    </Card>
  );
}

type CardFrameProps = Pick<CardProps, "variant" | "density" | "className" | "classNames">;

function FilterField({
  field,
  id,
  value,
  onChange,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const Renderer = rendererFor(field);
  return (
    <Renderer
      config={field}
      id={id}
      value={value}
      onChange={onChange}
      onBlur={() => {}}
      inputRef={() => {}}
      disabled={false}
      readonly={false}
      required={false}
      uploads={noUploads}
    />
  );
}

/**
 * Texto com rascunho local: digitar não aplica a cada tecla; a pausa aplica.
 * Valor que chega de fora (pílula removida, "Limpar filtros") troca o rascunho.
 */
function DraftTextFilter({
  field,
  id,
  value,
  onCommit,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onCommit: (value: unknown) => void;
}) {
  const external = typeof value === "string" ? value : "";
  const [draft, setDraft] = useState(external);
  const [synced, setSynced] = useState(external);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const commit = useRef(onCommit);
  commit.current = onCommit;

  // Ajuste durante a renderização (sem efeito): o valor de fora mudou e não
  // foi este campo que o aplicou.
  if (external !== synced) {
    setSynced(external);
    if (external !== draft) {
      clearTimeout(timer.current);
      setDraft(external);
    }
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <FilterField
      field={field}
      id={id}
      value={draft}
      onChange={(next) => {
        const text = typeof next === "string" ? next : "";
        setDraft(text);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => commit.current(text), TEXT_FILTER_DELAY_MS);
      }}
    />
  );
}
