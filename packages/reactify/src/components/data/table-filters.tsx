import { useEffect, useId, useRef, useState } from "react";
import type { FieldValues } from "react-hook-form";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "../actions/button/button";
import { Card, type CardProps } from "../content/card/card";
import { useInsideCard } from "../content/card/card-context";
import { Chip } from "../content/chip/chip";
import type { DateRangeValue, FieldConfig, FieldUploads } from "../form/field-types";
import { rendererFor } from "../form/field-registry";
import { formatDate } from "../../lib/format";
import { listItemPresence } from "../../lib/presence";
import { useKit } from "../../lib/kit-provider";
import type { KitMessages } from "../../lib/messages";
import { cn } from "../../lib/utils";
import { useKitDefaults } from "../../lib/kit-defaults";
import type { ClassNames } from "../../lib/customization";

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
};

export interface TableFiltersProps<V extends FieldValues> {
  /** Os mesmos campos do `FormBuilder`; o `name` é a chave do filtro. */
  fields: FilterFieldConfig<V>[];
  /** Filtros aplicados (controlado): cada chave preenchida vira uma pílula. */
  values: Partial<V>;
  /** Recebe os filtros inteiros, sem as chaves vazias. */
  onChange: (values: Partial<V>) => void;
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
  /** Espaçamento interno do cartão próprio; dentro de um `Card`, ignorado. */
  density?: CardProps["density"];
  /** Classes da raiz: o cartão, ou a faixa dentro de um `Card` (margem, largura). */
  className?: string;
  /**
   * Classes por parte (`tableFiltersParts`): `field` (a casa de cada campo
   * na grade), `chips` (a lista das pílulas aplicadas), `chip` (cada pílula)
   * e `clear` (o botão "Limpar filtros"). Sem filtro aplicado, `chips`,
   * `chip` e `clear` não aparecem.
   */
  classNames?: ClassNames<TableFiltersPart>;
}

/** As partes do TableFilters que aceitam classe em `classNames`. */
export const tableFiltersParts = ["field", "chips", "chip", "clear"] as const;
export type TableFiltersPart = (typeof tableFiltersParts)[number];

/** Filtro sem valor: some da lista de aplicados e da URL. */
export function isEmptyFilter(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === "" ||
    value === false ||
    (Array.isArray(value) && value.length === 0)
  );
}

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
  const options = "options" in field ? field.options : undefined;
  const label = (raw: unknown) =>
    options?.find((option) => option.value === raw)?.label ??
    (field.type === "autocomplete" && typeof raw === "string"
      ? resolved.get(labelKey(field.name, raw))
      : undefined) ??
    String(raw);
  if (Array.isArray(value)) return value.map(label).join(", ");
  if (value === true) return messages.yes;
  if (value instanceof Date) return date(value);
  return label(value);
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

function labelKey(name: string, value: string): string {
  return `${name}\u0000${value}`;
}

/**
 * Rótulos dos valores de autocomplete aplicados, pedidos a `loadOption` uma
 * vez por valor (a pílula não mostra o id cru quando a busca sabe o nome).
 */
function useAutocompleteLabels(
  fields: FieldConfig[],
  values: Record<string, unknown>,
): ReadonlyMap<string, string> {
  const [labels, setLabels] = useState<ReadonlyMap<string, string>>(new Map());
  const asked = useRef(new Set<string>());
  const pending = fields.flatMap((field) => {
    if (field.type !== "autocomplete" || !field.loadOption) return [];
    const { loadOption } = field;
    const raw = values[field.name];
    // Com `multiple`, cada valor da lista pede o próprio rótulo.
    const chosen = (Array.isArray(raw) ? raw : [raw]).filter(
      (item): item is string => typeof item === "string",
    );
    return chosen.map((value) => ({ key: labelKey(field.name, value), value, loadOption }));
  });
  const pendingKeys = pending.map((item) => item.key).join("\n");

  useEffect(() => {
    for (const { key, value, loadOption } of pending) {
      if (asked.current.has(key)) continue;
      asked.current.add(key);
      loadOption(value).then(
        (option) => {
          if (option) setLabels((previous) => new Map(previous).set(key, option.label));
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

/**
 * Filtros de uma lista num cartão próprio (o `Card` do kit), com os campos do
 * kit e as pílulas (`Chip` com fechar) do que está aplicado. Cada pílula
 * remove o seu filtro; "Limpar filtros" remove todos. Campo de texto guarda um
 * rascunho local e só aplica depois da pausa. A grade dos campos segue o
 * contêiner: uma coluna, duas a partir de `@md` (448px) e quatro a partir de
 * `@3xl` (768px).
 *
 * Dentro de um `Card` (a tabela num cartão) os filtros não abrem outro
 * quadro: viram uma faixa separada do que vem abaixo por um fio, sem fundo,
 * raio nem sombra próprios.
 *
 * O cartão dos filtros é um `Card`: sem `variant` e `density`, valem os
 * padrões do `Card` (`KitProvider` e `KitDefaults`, chave `Card`; a `global`
 * só alcança a densidade).
 *
 * Partes (`tableFiltersParts`): `field`, `chips`, `chip` e `clear`; a raiz
 * segue no `className`. `className` e `classNames` aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `TableFilters`, que também vale
 * para os filtros dentro da `DataTable`) e somam às da instância.
 * `classNames.chip` vence o `className` dos padrões do `Chip`.
 */
export function TableFilters<V extends FieldValues>(allProps: TableFiltersProps<V>) {
  const {
    fields,
    values,
    onChange,
    showClearAll = true,
    variant: ownVariant,
    density: ownDensity,
    className,
    classNames,
  } = useKitDefaults("TableFilters", allProps);
  // A superfície efetiva do cartão decide a pílula abaixo: resolvida aqui, e
  // não só no `Card`, para a pílula saber quando o quadro é tonal.
  const { variant, density } = useKitDefaults("Card", {
    variant: ownVariant,
    density: ownDensity,
  });
  const baseId = useId();
  const insideCard = useInsideCard();
  const { messages, locale } = useKit();
  const all = fields as FilterFieldConfig[];
  const current = values as Record<string, unknown>;
  const applied = all.filter((field) => !isEmptyFilter(current[field.name]));
  const resolved = useAutocompleteLabels(applied, current);
  // O texto aplica com atraso: a troca parte dos filtros de agora, não dos da
  // hora em que a tecla foi digitada.
  const latest = useRef(current);
  latest.current = current;

  const setValue = (name: string, value: unknown) =>
    onChange(compactFilters({ ...latest.current, [name]: value }) as Partial<V>);

  return (
    <FiltersFrame insideCard={insideCard} variant={variant} density={density} className={className}>
      {/* O contêiner é o miolo do cartão: a grade mede a largura que tem de
          fato, dentro ou fora da tabela. */}
      <div className="@container flex flex-col gap-3" role="search" aria-label={messages.filters}>
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
          {all.map((field) => {
            const id = `${baseId}-${field.name.replaceAll(".", "-")}`;
            return (
              <div key={field.name} className={cn("min-w-0", classNames?.field)}>
                {field.type === "text" ? (
                  <DraftTextFilter
                    field={field}
                    id={id}
                    value={current[field.name]}
                    onCommit={(value) => setValue(field.name, value)}
                  />
                ) : (
                  <FilterField
                    field={field}
                    id={id}
                    value={current[field.name]}
                    onChange={(value) => {
                      // Data em digitação chega como `Date` inválido (no
                      // formulário, quem barra é o schema). Aqui não há schema:
                      // o filtro anterior fica até a data valer. Não vira vazio,
                      // senão o campo apagaria o texto que está sendo digitado.
                      if (value instanceof Date && Number.isNaN(value.getTime())) return;
                      setValue(field.name, value);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        {/* A pílula aplicada entra e a removida sai; a faixa inteira entra com o
          primeiro filtro e sai com o último. */}
        <AnimatePresence initial={false}>
          {applied.length > 0 && (
            <motion.ul
              key="applied"
              {...listItemPresence({ layout: false })}
              aria-label={messages.appliedFilters}
              className={cn("flex flex-wrap items-center gap-2", classNames?.chips)}
            >
              <AnimatePresence initial={false}>
                {applied.map((field) => {
                  const text = `${field.label}: ${valueLabel(field, current[field.name], resolved, messages, locale)}`;
                  return (
                    <motion.li key={field.name} {...listItemPresence()} className="min-w-0">
                      <Chip
                        // No quadro tonal (papel batido) a pílula tonal sumiria no
                        // fundo: ela vira folha (`card`) com fio.
                        {...(variant === "tonal" && !insideCard && { variant: "outlined" })}
                        className={cn(
                          variant === "tonal" && !insideCard && "bg-card",
                          classNames?.chip,
                        )}
                        closable
                        closeLabel={messages.removeFilter(field.label)}
                        onClose={() => setValue(field.name, undefined)}
                      >
                        {text}
                      </Chip>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {showClearAll && (
                <motion.li layout="position" transition={listItemPresence().transition}>
                  <Button
                    variant="plain"
                    color="neutral"
                    className={classNames?.clear}
                    onClick={() => onChange({})}
                  >
                    {messages.clearFilters}
                  </Button>
                </motion.li>
              )}
            </motion.ul>
          )}
        </AnimatePresence>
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
  children,
}: Pick<CardProps, "variant" | "density" | "className" | "children"> & { insideCard: boolean }) {
  if (insideCard) {
    return <div className={cn("border-b border-border pb-4", className)}>{children}</div>;
  }
  return (
    <Card variant={variant} density={density} className={className}>
      {children}
    </Card>
  );
}

// Filtro aplica na hora e não tem campo de arquivo: nada sobe, nada bloqueia.
const noUploads: FieldUploads = {
  states: new Map(),
  start: () => {
    throw new Error("Filtro de tabela não envia arquivos.");
  },
  keepOnly: () => {},
};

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
