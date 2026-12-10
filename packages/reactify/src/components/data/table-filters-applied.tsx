import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { Button, type ButtonProps } from "../actions/button/button";
import { Chip, type ChipProps } from "../content/chip/chip";
import type { DateRangeValue, FieldConfig, FieldOptionValue } from "../form/field-types";
import { configOptions, findOption, optionText } from "../form/field-options";
import { isEmptyFilter } from "../../lib/collection";
import { formatDate } from "../../lib/format";
import { listItemPresence } from "../../lib/presence";
import { useKit } from "../../lib/kit-provider";
import type { KitMessages } from "../../lib/messages";
import { cn } from "../../lib/utils";
import { mergeSlotProps, type ClassNames } from "../../lib/customization";
import type { FilterFieldConfig, TableFiltersPart, TableFiltersSlotProps } from "./table-filters";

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

/**
 * As pílulas dos filtros aplicados, cada uma com o fechar que remove o seu
 * filtro na hora, e o "Limpar filtros" (com `onClearAll`).
 */
export function AppliedFilters({
  fields,
  values,
  onRemove,
  onClearAll,
  tonalFrame,
  classNames,
  slotProps,
}: {
  fields: readonly FilterFieldConfig[];
  values: Record<string, unknown>;
  onRemove: (name: string) => void;
  onClearAll?: () => void;
  /** O quadro é tonal (papel batido): a pílula tonal sumiria no fundo. */
  tonalFrame: boolean;
  classNames?: ClassNames<TableFiltersPart>;
  slotProps?: Pick<Partial<TableFiltersSlotProps>, "chip" | "clearButton">;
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
                    // No quadro tonal a pílula vira folha (`card`) com fio; o
                    // `slotProps.chip` da instância vence esse ajuste.
                    {...mergeSlotProps<
                      Pick<ChipProps, "className"> & TableFiltersSlotProps["chip"]
                    >(
                      {
                        ...(tonalFrame && { variant: "outlined" as const }),
                        className: cn(tonalFrame && "bg-card", classNames?.chip),
                      },
                      slotProps?.chip,
                    )}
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
                {...mergeSlotProps<Pick<ButtonProps, "variant" | "color" | "className">>(
                  { variant: "plain", color: "neutral", className: classNames?.clear },
                  slotProps?.clearButton,
                )}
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
