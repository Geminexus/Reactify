import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
  type RefObject,
} from "react";
import type { BaseUIEvent } from "@base-ui/react/types";

import type { FieldOption, FieldOptionValue } from "../field-types";
import {
  configOptions,
  findOption,
  optionText,
  sameOptionValue,
  warnUnknownValue,
} from "../field-options";
import { assignRef } from "../../../lib/assign-ref";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { useDebouncedCallback } from "../../../lib/use-debounced";
import { useFormat } from "../../../lib/use-format";
import type { AutocompleteFieldConfig } from "./autocomplete-field";

// As opções, a busca no servidor e o estado de edição do
// `AutocompleteFieldRenderer`. Interno.

/** Estado da busca no servidor; `idle` com a lista fechada ou sem `loadOptions`. */
export type SearchStatus = "idle" | "loading" | "done" | "error" | "short";

/** Motivos de troca do texto que vêm da digitação (os demais são o rótulo posto pelo Combobox). */
export const typedReasons = new Set(["input-change", "input-clear", "clear-press"]);

/**
 * Busca no servidor com a resposta mais recente valendo: cada busca ganha um
 * número, e a resposta de número antigo é descartada. `searchSoon` (digitação)
 * espera o `Timing.debounce` (`useDebouncedCallback`) e já marca `loading`, descartando a busca
 * em andamento; `cancel` (lista fechada) desarma a espera, descarta a
 * pendente e tira o `loading`.
 */
export function useRemoteSearch(
  loadOptions: AutocompleteFieldConfig["loadOptions"],
  onFound: (options: readonly FieldOption[]) => void,
  minQueryLength = 0,
) {
  // Por ref: config recriada a cada render do pai não muda a busca em andamento.
  const load = useRef(loadOptions);
  useEffect(() => {
    load.current = loadOptions;
  });
  const [found, setFound] = useState<readonly FieldOption[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const latest = useRef(0);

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

  // A pausa da digitação é o `Timing.debounce`; a última chamada vale.
  const runSoon = useDebouncedCallback(run);

  /**
   * Texto curto demais para buscar: descarta a busca pendente e deixa a
   * lista no estado vazio. Devolve `true` quando não deve buscar.
   */
  const tooShort = (query: string) => {
    if (query.trim().length >= minQueryLength) return false;
    runSoon.cancel();
    latest.current += 1;
    setFound([]);
    setStatus("short");
    return true;
  };

  /** Busca já (ao abrir a lista). */
  const search = (query: string) => {
    if (!load.current || tooShort(query)) return;
    runSoon.cancel();
    setStatus("loading");
    run(query, ++latest.current);
  };

  /** Busca depois da pausa na digitação. */
  const searchSoon = (query: string) => {
    if (!load.current || tooShort(query)) return;
    setStatus("loading");
    runSoon(query, ++latest.current);
  };

  const cancel = () => {
    runSoon.cancel();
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
export function useOptionLabels(
  values: readonly FieldOptionValue[],
  options: readonly FieldOption[] | undefined,
  loadOption: AutocompleteFieldConfig["loadOption"],
) {
  // O `Map` compara pelo tipo (SameValueZero): o texto "42" e o número 42 são chaves diferentes.
  const [known, setKnown] = useState<ReadonlyMap<FieldOptionValue, FieldOption>>(new Map());
  const remember = (seen: readonly FieldOption[]) =>
    setKnown((previous) => {
      const next = new Map(previous);
      for (const option of seen) next.set(option.value, option);
      return next;
    });
  const fixed = (item: FieldOptionValue) => (options ? findOption(options, item) : undefined);
  const labelOf = (item: FieldOptionValue): FieldOption =>
    fixed(item) ?? known.get(item) ?? { value: item, label: String(item) };

  const loader = useRef(loadOption);
  useEffect(() => {
    loader.current = loadOption;
  });
  // Valores já pedidos (inclusive os que voltaram `null`): um pedido por valor.
  const asked = useRef(new Set<FieldOptionValue>());
  // Em JSON, para o efeito rodar só quando a lista muda e o número seguir número.
  const unlabeled = JSON.stringify(values.filter((item) => !fixed(item) && !known.has(item)));
  useEffect(() => {
    const ask = loader.current;
    const pending = JSON.parse(unlabeled) as FieldOptionValue[];
    if (pending.length === 0 || !ask) return;
    for (const item of pending) {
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

/**
 * Avisa, em desenvolvimento, o valor guardado que não está nas `options`
 * fixas, como o `select`. Não avisa sem lista fixa (`loadOptions`), com
 * `allowCreate` (o valor de fora é uma tag criada) nem com `loading` (as
 * opções ainda vêm).
 */
export function useWarnUnknownValues(
  name: string,
  values: readonly FieldOptionValue[],
  fixedOptions: readonly FieldOption[] | undefined,
  skip: boolean,
) {
  const unknown =
    fixedOptions && !skip ? values.filter((item) => !findOption(fixedOptions, item)) : [];
  // Em JSON, para o efeito rodar só quando a lista muda e o número seguir número.
  const unknownKey = JSON.stringify(unknown);
  useEffect(() => {
    for (const item of JSON.parse(unknownKey) as FieldOptionValue[]) {
      warnUnknownValue("AutocompleteField", name, item);
    }
  }, [unknownKey, name]);
}

/**
 * Troca o texto do input como a digitação: o `setter` nativo (o React guarda
 * o valor anterior) e o evento `input`, que chega ao `onChange` do Base UI.
 */
export function setNativeValue(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Valor do formulário como lista de `value`, nos dois modos. */
export function toValues(value: unknown, multiple: boolean): FieldOptionValue[] {
  if (multiple) return Array.isArray(value) ? value.filter(isOptionValue) : [];
  return isOptionValue(value) && value !== "" ? [value] : [];
}

export function isOptionValue(value: unknown): value is FieldOptionValue {
  return typeof value === "string" || typeof value === "number";
}

/** Texto da lista vazia: buscando, erro, texto curto demais ou nada. */
export function emptyMessage(
  messages: KitMessages,
  status: SearchStatus,
  minLength: number,
  formatted: string,
): string {
  if (status === "loading") return messages.searching;
  if (status === "short") return messages.searchTooShort(formatted, minLength);
  if (status === "error") return messages.searchError;
  return messages.nothingFound;
}

/** Item da lista: uma opção ou o item "Criar" (`creating`), que vira opção ao ser escolhido. */
export type ListOption = FieldOption & { creating?: true };

/** Tira a marca do item "Criar": o que vai para o valor e para a lista é só a opção. */
export function toOption({ creating: _creating, ...option }: ListOption): FieldOption {
  return option;
}

/** Texto sem caixa nem acento, para filtrar as criadas na busca do servidor. */
function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
}

/**
 * As opções criadas pelo usuário e o item "Criar". As criadas ficam na lista
 * (marcadas ao reabrir, achadas pelo filtro) e sobrevivem às novas buscas do
 * servidor. O item "Criar" vem por último quando há texto sem opção de rótulo
 * igual (sem caixa nem acento) e a busca não está em curso nem com erro.
 */
export function useCreatableItems({
  found,
  typed,
  allowCreate,
  remoteSearch,
  blocked,
  remember,
  text,
}: {
  /** O texto de uma opção (`optionText`, com o nome do campo no aviso). */
  text: (option: FieldOption) => string;
  found: readonly FieldOption[];
  typed: string;
  allowCreate: boolean;
  remoteSearch: boolean;
  blocked: boolean;
  remember: (options: readonly FieldOption[]) => void;
}) {
  const { compareText } = useFormat();
  const [created, setCreated] = useState<readonly FieldOption[]>([]);
  const kept = created.filter(
    (option) =>
      !found.some((item) => sameOptionValue(item.value, option.value)) &&
      // Sem filtro local (`loadOptions`), só as criadas que combinam com o texto.
      (!remoteSearch || plain(text(option)).includes(plain(typed))),
  );
  const options: readonly FieldOption[] = [...found, ...kept];
  const match = options.find((option) => compareText(text(option), typed) === 0);
  // A opção desabilitada não se escolhe pelo Enter, e o rótulo dela também
  // não vira tag nova (seria uma cópia em texto da opção travada).
  const exact = match?.disabled ? undefined : match;
  const lockedMatch = !!match?.disabled;
  const canCreate = allowCreate && typed !== "" && !match && !blocked;
  const items: readonly ListOption[] = canCreate
    ? [...options, { value: typed, label: typed, creating: true }]
    : options;

  /** Guarda a opção criada na lista (clique e Enter passam por aqui). */
  const keep = (option: FieldOption) => {
    remember([option]);
    setCreated((previous) =>
      previous.some((item) => sameOptionValue(item.value, option.value))
        ? previous
        : [...previous, option],
    );
  };

  return { items, exact, lockedMatch, keep };
}

interface OptionsInput {
  config: AutocompleteFieldConfig;
  value: unknown;
}

/**
 * As opções do campo: o valor lido, os rótulos das escolhas, a busca no
 * servidor, o texto em digitação e os itens da lista (com o "Criar").
 */
export function useAutocompleteOptions({ config, value }: OptionsInput) {
  const multiple = config.multiple ?? false;
  const values = toValues(value, multiple);
  const { options: fixedList, optionLabel, optionValue } = config;
  // Normaliza só quando a lista ou a leitura mudam (a config estável do
  // `FormBuilder` não refaz a cada render).
  const fixedOptions = useMemo(
    () =>
      fixedList
        ? configOptions(
            { options: fixedList, optionLabel, optionValue },
            "AutocompleteField",
            config.name,
          )
        : undefined,
    [fixedList, optionLabel, optionValue, config.name],
  );
  useWarnUnknownValues(config.name, values, fixedOptions, !!config.allowCreate || !!config.loading);
  const { labelOf, remember } = useOptionLabels(values, fixedOptions, config.loadOption);
  const remote = useRemoteSearch(config.loadOptions, remember, config.minQueryLength);
  const selected = values.map(labelOf);
  // Enquanto a busca nova não volta, a lista fica vazia (com "Buscando…"): a
  // resposta da busca anterior não fica à vista nem selecionável.
  const found = fixedOptions ?? (remote.status === "loading" ? [] : remote.found);
  // Texto no input; com `multiple`, é controlado (criar uma tag o limpa).
  const [text, setText] = useState("");
  const typed = text.trim();
  const blocked = remote.status === "loading" || remote.status === "error";
  const creatable = { allowCreate: !!config.allowCreate, remoteSearch: !!config.loadOptions };
  const where = `AutocompleteField "${config.name}"`;
  const textOfOption = (option: FieldOption) => optionText(option, where);
  const { items, exact, lockedMatch, keep } = useCreatableItems({
    found,
    typed,
    blocked,
    remember,
    text: textOfOption,
    ...creatable,
  });
  return {
    multiple,
    values,
    selected,
    items,
    exact,
    lockedMatch,
    keep,
    remember,
    remote,
    text,
    setText,
    typed,
    textOfOption,
  };
}

type AutocompleteOptions = ReturnType<typeof useAutocompleteOptions>;

interface HandlersInput {
  config: AutocompleteFieldConfig;
  options: AutocompleteOptions;
  onChange: (value: FieldOptionValue | FieldOptionValue[] | undefined) => void;
  readonly: boolean | undefined;
  disabled: boolean | undefined;
  inputRef: unknown;
  /**
   * As ações do Combobox (fechar a lista). O `ref` nasce no renderizador: o
   * tipo delas mora num módulo interno do Base UI, e devolvê-lo daqui
   * impediria gerar a declaração deste arquivo.
   */
  actions: RefObject<{ close: () => void } | null>;
}

/**
 * O aberto da lista, o input visível, os controles do painel e o que cada
 * gesto faz no valor (escolher, criar pelo Enter, digitar, abrir e fechar).
 */
export function useAutocompleteHandlers({
  config,
  options,
  onChange,
  readonly,
  disabled,
  inputRef,
  actions,
}: HandlersInput) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const { multiple, values, selected, exact, lockedMatch, keep, remember, remote, text, setText } =
    options;
  const { typed } = options;
  const customFilter = config.filter;
  // `defaultOpen`: a lista nasce aberta (nunca com `readonly` nem `disabled`).
  const startOpen = !!config.defaultOpen && !readonly && !disabled;
  const isOpen = useRef(startOpen);
  // O aberto de fato, para o `data-open` da moldura (como no `SearchField`).
  const [popupOpen, setPopupOpen] = useState(startOpen);
  // Aberta ao montar, a busca do servidor roda como numa abertura.
  const searchAtStart = useRef(startOpen ? () => remote.search("") : undefined);
  useEffect(() => {
    searchAtStart.current?.();
  }, []);
  // Marcada ao criar com `multiple`: o fechamento que o Base UI faz em seguida é cancelado.
  const keepOpen = useRef(false);
  // Texto digitado que a próxima busca usa (o rótulo posto ao escolher não conta).
  const query = useRef("");
  const highlighted = useRef<FieldOption | undefined>(undefined);
  // O input visível e as ações do Combobox. O `inputRef` do formulário recebe o
  // mesmo input: o foco por código (o primeiro erro, o `ref` do app) cai onde a
  // pessoa digita, não no input escondido do Base UI.
  const localInput = useRef<HTMLInputElement>(null);
  const setInput = useCallback(
    (node: HTMLInputElement | null) => {
      localInput.current = node;
      assignRef(inputRef as Ref<HTMLInputElement> | undefined, node);
    },
    [inputRef],
  );
  // Marcado enquanto o `clear` do painel apaga o texto: o Base UI zera a
  // escolha com o input vazio, e o `clear` apaga só o texto.
  const clearingText = useRef(false);

  // Os controles do cabeçalho e do rodapé do painel. O texto se apaga pelo
  // evento de digitação do input, para o Base UI e a busca seguirem o mesmo
  // caminho da tecla.
  const focusInput = () => localInput.current?.focus();
  const popupControls = {
    value: text,
    close: () => actions.current?.close(),
    clear: () => {
      const element = localInput.current;
      if (!element) return;
      clearingText.current = true;
      setNativeValue(element, "");
      clearingText.current = false;
      element.focus();
    },
    focusInput,
  };

  const commit = (next: readonly FieldOption[]) =>
    onChange(multiple ? next.map((option) => option.value) : next[0]?.value);

  // Tag nova: Enter sem opção destacada guarda o texto digitado; texto igual
  // ao rótulo de uma opção escolhe a opção.
  const onKeyDown = (event: BaseUIEvent<KeyboardEvent<HTMLInputElement>>) => {
    if (!config.allowCreate || event.key !== "Enter" || event.nativeEvent.isComposing) return;
    if (highlighted.current !== undefined || typed === "") return;
    // Nem envia o formulário nem deixa o Combobox fechar a lista.
    event.preventDefault();
    event.preventBaseUIHandler();
    // Texto igual ao rótulo de uma opção desabilitada: o Enter não faz nada.
    if (lockedMatch) return;
    const option = exact ?? { value: typed, label: typed };
    keep(option);
    if (!values.some((item) => sameOptionValue(item, option.value))) {
      commit(multiple ? [...selected, option] : [option]);
    }
    // Com `multiple`, a lista segue aberta para a próxima tag; sem, a escolha acabou.
    if (multiple) setText("");
    else actions.current?.close();
  };

  const busy = config.loading || remote.status === "loading";
  const minQuery = config.minQueryLength ?? 0;
  const emptyText = emptyMessage(messages, remote.status, minQuery, formatCount(minQuery));
  // `maxChips` só vale com `multiple` e a partir de 1; inválido = sem limite.
  const maxChips =
    multiple && config.maxChips !== undefined && config.maxChips >= 1 ? config.maxChips : undefined;
  const { maxChips: askedMaxChips, name: fieldName } = config;
  useEffect(() => {
    if (askedMaxChips === undefined) return;
    if (!multiple) {
      warnOnce(
        `AutocompleteField "${fieldName}": \`maxChips\` só vale com \`multiple\`; remova-o ou use \`multiple\`.`,
      );
    } else if (!(askedMaxChips >= 1)) {
      warnOnce(
        `AutocompleteField "${fieldName}": \`maxChips\` precisa ser 1 ou mais; sem limite, todos os chips aparecem. Remova-o para não limitar.`,
      );
    }
  }, [askedMaxChips, multiple, fieldName]);

  // Com `loadOptions`, quem filtra é o servidor; o `filter` próprio recebe
  // a opção normalizada, e o item "Criar" passa sempre.
  const filter = config.loadOptions
    ? null
    : customFilter
      ? (option: ListOption, query: string) => !!option.creating || customFilter(option, query)
      : undefined;

  const onValueChange = (next: ListOption | ListOption[] | null) => {
    if (clearingText.current) return;
    const picked = next === null ? [] : Array.isArray(next) ? next : [next];
    const list = picked.map(toOption);
    remember(list);
    // O item "Criar" escolhido vira opção da lista; com `multiple`, o texto se limpa.
    const made = picked.find((option) => option.creating);
    if (made) {
      keep(toOption(made));
      if (multiple) {
        setText("");
        keepOpen.current = true;
      }
    }
    commit(list);
    // Depois de escolher, a próxima abertura busca do começo.
    query.current = "";
  };

  const onInputValueChange = (next: string, details: { reason: string }) => {
    setText(next);
    // Só a digitação busca; o rótulo que o Combobox põe ao escolher não.
    if (!typedReasons.has(details.reason)) return;
    query.current = next;
    if (isOpen.current) remote.searchSoon(next);
  };

  const onOpenChange = (open: boolean, details: { cancel: () => void }) => {
    // Só leitura: o input segue focável, mas a lista não abre.
    if (open && readonly) {
      details.cancel();
      return;
    }
    // O Base UI fecha a lista do `multiple` ao escolher com texto no
    // input; criar uma tag a mantém aberta, como o Enter.
    if (!open && keepOpen.current) {
      keepOpen.current = false;
      details.cancel();
      return;
    }
    isOpen.current = open;
    setPopupOpen(open);
    // Abrir busca o texto digitado até ali; fechar descarta a busca
    // pendente e tira o carregando.
    if (open) remote.search(query.current);
    else remote.cancel();
  };

  const onItemHighlighted = (option: FieldOption | undefined) => {
    highlighted.current = option;
  };

  return {
    startOpen,
    popupOpen,
    localInput,
    setInput,
    onItemHighlighted,
    popupControls,
    commit,
    onKeyDown,
    busy,
    emptyText,
    maxChips,
    filter,
    onValueChange,
    onInputValueChange,
    onOpenChange,
  };
}
