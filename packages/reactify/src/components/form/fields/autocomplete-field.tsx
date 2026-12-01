import { useEffect, useRef, useState, type Ref } from "react";

import type { FieldConfig, FieldOption, FieldRendererProps } from "../field-types";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../../../primitives/combobox";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttr,
  fieldControlClass,
  FieldFrame,
} from "./field-frame";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";

type AutocompleteConfig = Extract<FieldConfig, { type: "autocomplete" }>;

/** Espera entre a digitação e a busca. */
const SEARCH_DELAY_MS = 250;

type SearchState = { status: "loading" } | { status: "done" } | { status: "error" };

/**
 * Escolha única numa lista grande, buscada no servidor por `loadOptions`:
 * `Combobox` do Base UI sem filtro local (`filter={null}`). Resposta antiga
 * que chega depois da nova é descartada. O formulário guarda só o `value`; o
 * rótulo sai das opções já buscadas (a primeira busca, com texto vazio, roda ao
 * montar). Se o valor inicial não vier nela, o campo pede o rótulo a
 * `loadOption`; sem ela (ou com `null`), mostra o próprio valor.
 */
export function AutocompleteField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<AutocompleteConfig>) {
  const { messages } = useKit();
  // As funções da config vêm por ref: config recriada a cada render do pai não
  // dispara nova busca. Só o texto digitado (e o valor sem rótulo) disparam.
  const loaders = useRef({ loadOptions: config.loadOptions, loadOption: config.loadOption });
  useEffect(() => {
    loaders.current = { loadOptions: config.loadOptions, loadOption: config.loadOption };
  });
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<FieldOption[]>([]);
  const [search, setSearch] = useState<SearchState>({ status: "loading" });
  // Toda opção já vista (buscas e escolha): dá o rótulo do valor atual.
  const [known, setKnown] = useState<ReadonlyMap<string, FieldOption>>(new Map());
  const remember = (options: FieldOption[]) =>
    setKnown((previous) => {
      const next = new Map(previous);
      for (const option of options) next.set(option.value, option);
      return next;
    });
  // Valores já pedidos a `loadOption` (inclusive os que voltaram `null`): um pedido por valor.
  const askedLabel = useRef(new Set<string>());

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      setSearch({ status: "loading" });
      loaders.current.loadOptions(query).then(
        (options) => {
          if (!current) return;
          setItems(options);
          remember(options);
          setSearch({ status: "done" });
        },
        () => current && setSearch({ status: "error" }),
      );
    }, SEARCH_DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);

  // Valor que a busca não trouxe (edição de um item fora da primeira página):
  // pede o rótulo a `loadOption`, depois da primeira busca terminar.
  const unlabeled =
    typeof value === "string" && search.status !== "loading" && !known.has(value) ? value : null;
  useEffect(() => {
    const { loadOption } = loaders.current;
    if (!unlabeled || !loadOption || askedLabel.current.has(unlabeled)) return;
    askedLabel.current.add(unlabeled);
    let current = true;
    loadOption(unlabeled).then(
      (option) => current && option && remember([option]),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [unlabeled]);

  const selected = typeof value === "string" ? (known.get(value) ?? { value, label: value }) : null;

  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error}>
      <FieldBox {...fieldBoxStyle(config)}>
        <Combobox
          items={items}
          filter={null}
          value={selected}
          onValueChange={(next: FieldOption | null) => onChange(next?.value)}
          // Só a digitação busca; o texto que o Combobox põe ao escolher ou ao
          // receber o valor inicial (o rótulo) não vira consulta.
          onInputValueChange={(text, details) => {
            if (
              details.reason === "input-change" ||
              details.reason === "input-clear" ||
              details.reason === "clear-press"
            )
              setQuery(text);
          }}
          itemToStringLabel={(option: FieldOption) => option.label}
          isItemEqualToValue={(a: FieldOption, b: FieldOption) => a.value === b.value}
          inputRef={inputRef as Ref<HTMLInputElement>}
        >
          <ComboboxInput
            {...fieldControlAttr}
            id={id}
            onBlur={onBlur}
            showClear={selected !== null}
            placeholder={config.placeholder ?? messages.searchPlaceholder}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(id, config.help, error)}
            // O `className` vai ao grupo do input (fio e anel próprios); o
            // anel do grupo some na mesma variante em que o primitivo o acende.
            // O input estica até a altura da moldura, e o botão de abrir (44px
            // no celular) invade o fio em 1px de cada lado, como antes, em vez
            // de empurrar a moldura para além da densidade.
            className={cn(
              fieldControlClass,
              "has-[[data-slot=input-group-control]:focus-visible]:ring-0 has-[[data-slot][aria-invalid=true]]:ring-0 [&_[data-slot=input-group-control]]:h-auto [&_[data-slot=input-group-control]]:self-stretch [&>[data-slot=input-group-addon]]:-my-px [&>[data-slot=input-group-addon]]:py-0",
            )}
          />
          <ComboboxContent>
            <ComboboxEmpty>
              {search.status === "loading"
                ? messages.searching
                : search.status === "error"
                  ? messages.searchError
                  : messages.nothingFound}
            </ComboboxEmpty>
            <ComboboxList>
              {(option: FieldOption) => (
                <ComboboxItem key={option.value} value={option} className="min-h-11 md:min-h-8">
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{option.label}</span>
                    {option.description && (
                      <span className="truncate text-meta text-muted-foreground">
                        {option.description}
                      </span>
                    )}
                  </span>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FieldBox>
    </FieldFrame>
  );
}
