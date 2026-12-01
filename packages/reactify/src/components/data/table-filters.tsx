import { useEffect, useId, useRef, useState } from "react";
import type { FieldValues } from "react-hook-form";
import { XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "../actions/button/button";
import type { DateRangeValue, FieldConfig, FieldUploads } from "../form/field-types";
import { rendererFor } from "../form/field-registry";
import { formatDate } from "../../lib/format";
import { listItemPresence } from "../../lib/presence";
import { useKit } from "../../lib/kit-provider";
import type { KitMessages } from "../../lib/messages";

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
  values: Partial<V>;
  /** Recebe os filtros inteiros, sem as chaves vazias. */
  onChange: (values: Partial<V>) => void;
  /**
   * Mostra "Limpar filtros" ao lado das pílulas. A `DataTable` desliga quando
   * o vazio por filtro já oferece o mesmo botão.
   */
  showClearAll?: boolean;
}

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
): string {
  if (field.type === "date" && field.range && isDateRange(value)) {
    return messages.dateRange(
      formatDate(value.from, "date") ?? String(value.from),
      formatDate(value.to, "date") ?? String(value.to),
    );
  }
  if (field.type === "date") return formatDate(value, "date") ?? String(value);
  const options = "options" in field ? field.options : undefined;
  const label = (raw: unknown) =>
    options?.find((option) => option.value === raw)?.label ??
    (field.type === "autocomplete" && typeof raw === "string"
      ? resolved.get(labelKey(field.name, raw))
      : undefined) ??
    String(raw);
  if (Array.isArray(value)) return value.map(label).join(", ");
  if (value === true) return messages.yes;
  if (value instanceof Date) return formatDate(value, "date") ?? String(value);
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
 * Filtros de uma lista, com os campos do kit e as pílulas do que está
 * aplicado. Cada pílula remove o seu filtro; "Limpar filtros" remove todos.
 * Campo de texto guarda um rascunho local e só aplica depois da pausa.
 */
export function TableFilters<V extends FieldValues>({
  fields,
  values,
  onChange,
  showClearAll = true,
}: TableFiltersProps<V>) {
  const baseId = useId();
  const { messages } = useKit();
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
    <div className="flex flex-col gap-3" role="search" aria-label={messages.filters}>
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
        {all.map((field) => {
          const id = `${baseId}-${field.name.replaceAll(".", "-")}`;
          return (
            <div key={field.name} className="min-w-0">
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
            className="flex flex-wrap items-center gap-2"
          >
            <AnimatePresence initial={false}>
              {applied.map((field) => {
                const text = `${field.label}: ${valueLabel(field, current[field.name], resolved, messages)}`;
                return (
                  <motion.li key={field.name} {...listItemPresence()} className="min-w-0">
                    <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-border bg-muted py-0.5 pr-0.5 pl-2 text-ui">
                      <span className="truncate">{text}</span>
                      <Button
                        variant="text"
                        color="neutral"
                        size="icon"
                        aria-label={messages.removeFilter(field.label)}
                        className="size-11 sm:size-6"
                        onClick={() => setValue(field.name, undefined)}
                      >
                        <XIcon aria-hidden className="size-3.5" />
                      </Button>
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {showClearAll && (
              <motion.li layout="position" transition={listItemPresence().transition}>
                <Button variant="plain" color="neutral" onClick={() => onChange({})}>
                  {messages.clearFilters}
                </Button>
              </motion.li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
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
