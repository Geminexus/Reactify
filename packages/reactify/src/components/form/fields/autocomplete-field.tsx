import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import type { BaseUIEvent } from "@base-ui/react/types";
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";

import type {
  AutocompleteItemState,
  FieldConfig,
  FieldOption,
  FieldRendererProps,
} from "../field-types";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  useComboboxAnchor,
} from "../../../primitives/combobox";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
} from "./field-frame";
import { Button } from "../../actions/button/button";
import { Chip } from "../../content/chip/chip";
import { ListItem } from "../../data/list/list-item";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";

type AutocompleteConfig = Extract<FieldConfig, { type: "autocomplete" }>;

/** Estado da busca no servidor; `idle` com a lista fechada ou sem `loadOptions`. */
type SearchStatus = "idle" | "loading" | "done" | "error";

/** Motivos de troca do texto que vêm da digitação (os demais são o rótulo posto pelo Combobox). */
const typedReasons = new Set(["input-change", "input-clear", "clear-press"]);

// Botões dentro da moldura (limpar, abrir): os mesmos do `FieldBox`, 32px a
// partir de `md` e 44px no celular.
const boxButtonClass = "mx-0.5 shrink-0 self-center md:size-8";

function defaultRenderItem(option: FieldOption, { selected }: AutocompleteItemState): ReactNode {
  return (
    <ListItem
      density="compact"
      title={option.label}
      description={option.description}
      meta={selected ? <CheckIcon className="size-4" aria-hidden /> : undefined}
      selected={selected}
    />
  );
}

/**
 * Espera entre a última tecla e a busca no servidor: poupa uma busca por
 * tecla sem que cada consumidor precise de debounce próprio. A busca ao abrir
 * a lista não espera.
 */
const TYPING_SEARCH_DELAY_MS = 250;

/**
 * Busca no servidor com a resposta mais recente valendo: cada busca ganha um
 * número, e a resposta de número antigo é descartada. `searchSoon` (digitação)
 * espera `TYPING_SEARCH_DELAY_MS` e já marca `loading`, descartando a busca
 * em andamento; `cancel` (lista fechada) desarma a espera, descarta a
 * pendente e tira o `loading`.
 */
function useRemoteSearch(
  loadOptions: AutocompleteConfig["loadOptions"],
  onFound: (options: readonly FieldOption[]) => void,
) {
  // Por ref: config recriada a cada render do pai não muda a busca em andamento.
  const load = useRef(loadOptions);
  useEffect(() => {
    load.current = loadOptions;
  });
  const [found, setFound] = useState<readonly FieldOption[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const latest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (query: string, ticket: number) => {
    const loader = load.current;
    if (!loader) return;
    // `new Promise` também pega o erro síncrono de um `loadOptions` que não é `async`.
    new Promise<FieldOption[]>((resolve) => resolve(loader(query))).then(
      (options) => {
        if (ticket !== latest.current) return;
        setFound(options);
        onFound(options);
        setStatus("done");
      },
      () => {
        if (ticket !== latest.current) return;
        setFound([]);
        setStatus("error");
      },
    );
  };

  /** Busca já (ao abrir a lista). */
  const search = (query: string) => {
    if (!load.current) return;
    clearTimeout(timer.current);
    setStatus("loading");
    run(query, ++latest.current);
  };

  /** Busca depois da pausa na digitação. */
  const searchSoon = (query: string) => {
    if (!load.current) return;
    clearTimeout(timer.current);
    setStatus("loading");
    const ticket = ++latest.current;
    timer.current = setTimeout(() => run(query, ticket), TYPING_SEARCH_DELAY_MS);
  };

  const cancel = () => {
    clearTimeout(timer.current);
    latest.current += 1;
    setStatus("idle");
  };

  return { found, status, search, searchSoon, cancel };
}

/**
 * Rótulo de cada valor: das `options` fixas ou de toda opção já vista
 * (buscas, `loadOption`, tags criadas). Valor sem rótulo conhecido (edição de
 * um item fora da primeira página) pede o rótulo a `loadOption`, uma vez por
 * valor; sem ela, o rótulo é o próprio valor. A resposta que chega depois
 * continua valendo: o rótulo não depende da busca que está na tela.
 */
function useOptionLabels(
  values: readonly string[],
  options: AutocompleteConfig["options"],
  loadOption: AutocompleteConfig["loadOption"],
) {
  const [known, setKnown] = useState<ReadonlyMap<string, FieldOption>>(new Map());
  const remember = (seen: readonly FieldOption[]) =>
    setKnown((previous) => {
      const next = new Map(previous);
      for (const option of seen) next.set(option.value, option);
      return next;
    });
  const fixed = (item: string) => options?.find((option) => option.value === item);
  const labelOf = (item: string): FieldOption =>
    fixed(item) ?? known.get(item) ?? { value: item, label: item };

  const loader = useRef(loadOption);
  useEffect(() => {
    loader.current = loadOption;
  });
  // Valores já pedidos (inclusive os que voltaram `null`): um pedido por valor.
  const asked = useRef(new Set<string>());
  const unlabeled = values.filter((item) => !fixed(item) && !known.has(item)).join("\n");
  useEffect(() => {
    const ask = loader.current;
    if (!unlabeled || !ask) return;
    for (const item of unlabeled.split("\n")) {
      if (asked.current.has(item)) continue;
      asked.current.add(item);
      ask(item).then(
        (option) => option && remember([option]),
        () => {},
      );
    }
  }, [unlabeled]);

  return { labelOf, remember };
}

/** Valor do formulário como lista de `value`, nos dois modos. */
function toValues(value: unknown, multiple: boolean): string[] {
  if (multiple) {
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  }
  return typeof value === "string" && value !== "" ? [value] : [];
}

/** Texto da lista vazia: buscando, erro, convite a criar a tag (`creatable`) ou nada. */
function emptyMessage(messages: KitMessages, status: SearchStatus, creatable?: string): string {
  if (status === "loading") return messages.searching;
  if (status === "error") return messages.searchError;
  return creatable === undefined ? messages.nothingFound : messages.createOption(creatable);
}

/** Limpar (com valor e `clearable`) ou abrir a lista, na ponta da moldura. */
function BoxAction({ clear, readonly }: { clear: boolean; readonly?: boolean }) {
  const { messages } = useKit();
  if (clear) {
    return (
      <ComboboxPrimitive.Clear
        render={
          <Button
            variant="text"
            color="neutral"
            size="icon"
            aria-label={messages.clearInput}
            className={boxButtonClass}
          />
        }
      >
        <XIcon aria-hidden />
      </ComboboxPrimitive.Clear>
    );
  }
  if (readonly) return null;
  return (
    <ComboboxPrimitive.Trigger
      render={
        <Button
          variant="text"
          color="neutral"
          size="icon"
          aria-label={messages.openOptions}
          className={boxButtonClass}
        />
      }
    >
      <ChevronDownIcon aria-hidden />
    </ComboboxPrimitive.Trigger>
  );
}

/** Opção da lista: o papel e o teclado são do Combobox; o desenho, do `renderItem`. */
function OptionItem({
  option,
  renderItem,
}: {
  option: FieldOption;
  renderItem: NonNullable<AutocompleteConfig["renderItem"]>;
}) {
  return (
    <ComboboxPrimitive.Item
      value={option}
      className="flex min-h-11 w-full cursor-default items-center rounded-sm px-2 outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground md:min-h-8"
      render={(props, state) => (
        <div {...props}>
          {renderItem(option, { selected: state.selected, active: state.highlighted })}
        </div>
      )}
    />
  );
}

/**
 * Escolha numa lista com busca, sobre o `Combobox` do Base UI. As opções vêm
 * de `options` (lista fixa, filtrada pelo rótulo) ou de `loadOptions` (busca
 * no servidor, sem filtro local).
 *
 * Com `loadOptions`, a busca roda ao abrir a lista (na hora) e depois de uma
 * pausa curta na digitação com ela aberta: cada busca ganha um número, e só a resposta
 * da mais recente entra na lista (a antiga que chega depois é descartada).
 * Fechar a lista também descarta a busca pendente e tira o `loading`, que
 * fica só enquanto a busca mais recente não volta; nesse tempo a lista fica
 * vazia, com "Buscando…". Erro de `loadOptions` vira o texto de erro na lista.
 *
 * O formulário guarda só o `value` (ou a lista deles, com `multiple`). O
 * rótulo sai das opções já vistas; o valor que nenhuma busca trouxe (edição)
 * pede o rótulo a `loadOption` e, sem ela, aparece como o próprio valor.
 *
 * Com `clearable`, o botão Limpar é o do `Combobox`: além de zerar o valor,
 * ele zera o texto digitado e devolve o foco ao input.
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
  const multiple = config.multiple ?? false;
  const anchor = useComboboxAnchor();
  const values = toValues(value, multiple);
  const { labelOf, remember } = useOptionLabels(values, config.options, config.loadOption);
  const remote = useRemoteSearch(config.loadOptions, remember);
  const selected = values.map(labelOf);
  // Enquanto a busca nova não volta, a lista fica vazia (com "Buscando…"): a
  // resposta da busca anterior não fica à vista nem selecionável.
  const options = config.options ?? (remote.status === "loading" ? [] : remote.found);
  // Texto no input; com `multiple`, é controlado (o Enter que cria uma tag o limpa).
  const [text, setText] = useState("");
  const isOpen = useRef(false);
  // Texto digitado que a próxima busca usa (o rótulo posto ao escolher não conta).
  const query = useRef("");
  const highlighted = useRef<FieldOption | undefined>(undefined);
  // O input em si (o `inputRef` é do formulário) e as ações do Combobox.
  const localInput = useRef<HTMLInputElement>(null);
  const actions = useRef<ComboboxPrimitive.Root.Actions | null>(null);

  const commit = (next: readonly FieldOption[]) =>
    onChange(multiple ? next.map((option) => option.value) : next[0]?.value);

  const typed = text.trim();
  const exact = options.find(
    (option) => option.label.toLocaleLowerCase() === typed.toLocaleLowerCase(),
  );

  // Tag nova: Enter sem opção destacada guarda o texto digitado; texto igual
  // ao rótulo de uma opção escolhe a opção.
  const onKeyDown = (event: BaseUIEvent<KeyboardEvent<HTMLInputElement>>) => {
    if (!config.allowCreate || event.key !== "Enter" || event.nativeEvent.isComposing) return;
    if (highlighted.current !== undefined || typed === "") return;
    // Nem envia o formulário nem deixa o Combobox fechar a lista.
    event.preventDefault();
    event.preventBaseUIHandler();
    const option = exact ?? { value: typed, label: typed };
    remember([option]);
    if (!values.includes(option.value)) commit(multiple ? [...selected, option] : [option]);
    // Com `multiple`, a lista segue aberta para a próxima tag; sem, a escolha acabou.
    if (multiple) setText("");
    else actions.current?.close();
  };

  const busy = config.loading || remote.status === "loading";
  const emptyText = emptyMessage(
    messages,
    remote.status,
    config.allowCreate && typed !== "" && !exact ? typed : undefined,
  );
  const renderItem = config.renderItem ?? defaultRenderItem;

  const input = (
    <ComboboxPrimitive.Input
      render={<Input />}
      ref={localInput}
      {...fieldControlAttrs(busy)}
      id={id}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      placeholder={
        multiple && values.length > 0
          ? undefined
          : (config.placeholder ?? messages.searchPlaceholder)
      }
      aria-invalid={!!error || undefined}
      aria-describedby={describedBy(id, { hint: config.hint, error })}
      className={cn(fieldControlClass, multiple && "min-w-16 px-1")}
    />
  );

  return (
    <FieldFrame id={id} label={config.label} hint={config.hint} error={error}>
      <FieldBox {...fieldBoxStyle(config)} loading={busy} readonly={config.readonly}>
        <Combobox<FieldOption, boolean>
          multiple={multiple}
          actionsRef={actions}
          items={options}
          // Com `loadOptions`, quem filtra é o servidor.
          filter={config.loadOptions ? null : undefined}
          value={multiple ? selected : (selected[0] ?? null)}
          onValueChange={(next: FieldOption | FieldOption[] | null) => {
            const list = next === null ? [] : Array.isArray(next) ? next : [next];
            remember(list);
            commit(list);
            // Depois de escolher, a próxima abertura busca do começo.
            query.current = "";
          }}
          inputValue={multiple ? text : undefined}
          onInputValueChange={(next, details) => {
            setText(next);
            // Só a digitação busca; o rótulo que o Combobox põe ao escolher não.
            if (!typedReasons.has(details.reason)) return;
            query.current = next;
            if (isOpen.current) remote.searchSoon(next);
          }}
          onItemHighlighted={(option: FieldOption | undefined) => {
            highlighted.current = option;
          }}
          itemToStringLabel={(option: FieldOption) => option.label}
          isItemEqualToValue={(a: FieldOption, b: FieldOption) => a.value === b.value}
          inputRef={inputRef as Ref<HTMLInputElement>}
          readOnly={config.readonly}
          onOpenChange={(open, details) => {
            // Só leitura: o input segue focável, mas a lista não abre.
            if (open && config.readonly) {
              details.cancel();
              return;
            }
            isOpen.current = open;
            // Abrir busca o texto digitado até ali; fechar descarta a busca
            // pendente e tira o carregando.
            if (open) remote.search(query.current);
            else remote.cancel();
          }}
        >
          <div ref={anchor} className="flex min-w-0 flex-1 items-stretch">
            {multiple ? (
              // Os chips se registram no `Combobox.Chips`: Backspace no input
              // vazio tira o último, e as setas andam entre os chips.
              <ComboboxPrimitive.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 ps-1.5">
                {selected.map((option) => (
                  <ComboboxPrimitive.Chip
                    key={option.value}
                    className="inline-flex max-w-full rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Chip
                      density="compact"
                      closable={!config.readonly}
                      closeLabel={messages.removeOption(option.label)}
                      onClose={() => {
                        commit(selected.filter((item) => item.value !== option.value));
                        localInput.current?.focus();
                      }}
                    >
                      {option.label}
                    </Chip>
                  </ComboboxPrimitive.Chip>
                ))}
                {input}
              </ComboboxPrimitive.Chips>
            ) : (
              input
            )}
            <BoxAction
              clear={!!config.clearable && !config.readonly && values.length > 0}
              readonly={config.readonly}
            />
          </div>
          <ComboboxContent anchor={anchor}>
            <ComboboxEmpty>{emptyText}</ComboboxEmpty>
            <ComboboxList>
              {(option: FieldOption) => (
                <OptionItem key={option.value} option={option} renderItem={renderItem} />
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FieldBox>
    </FieldFrame>
  );
}
