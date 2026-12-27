import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import type { BaseUIEvent } from "@base-ui/react/types";

import type {
  AutocompleteFieldPart,
  AutocompleteFieldSlotProps,
  FieldConfig,
  FieldOption,
  FieldOptionAccessors,
  FieldOptionRender,
  FieldOptionState,
  FieldOptionValue,
  FieldOptions,
  FieldRendererProps,
} from "../field-types";
import {
  configOptions,
  findOption,
  optionKey,
  optionNameProps,
  optionSupport,
  optionText,
  sameOptionValue,
  warnUnknownValue,
} from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { assignRef } from "../../../lib/assign-ref";
import { mergeSlotProps, type ClassNames } from "../../../lib/customization";
import { Combobox, ComboboxList } from "../../../primitives/combobox";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  labelId,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { FieldPopup } from "./field-popup";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { warnOnce } from "../../../lib/dev-warning";
import { Button } from "../../actions/button/button";
import { Chip } from "../../content/chip/chip";
import { ListItem } from "../../data/list/list-item";
import { useDebouncedCallback } from "../../../lib/use-debounced";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import { useFieldInputProps } from "./field-input";
import { useFormat } from "../../../lib/use-format";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages";

export type AutocompleteFieldConfig = Extract<FieldConfig, { type: "autocomplete" }>;

/** Estado da busca no servidor; `idle` com a lista fechada ou sem `loadOptions`. */
type SearchStatus = "idle" | "loading" | "done" | "error" | "short";

/** Motivos de troca do texto que vêm da digitação (os demais são o rótulo posto pelo Combobox). */
const typedReasons = new Set(["input-change", "input-clear", "clear-press"]);

// Botões dentro da moldura (limpar, abrir): os mesmos do `FieldBox`, 32px a
// partir de `md` e 44px no celular.
const boxButtonClass = "mx-0.5 shrink-0 self-center md:size-8";

type ListItemSlot = AutocompleteFieldSlotProps["listItem"];

/** A opção padrão: o `ListItem` (densidade da lista), somado ao `slotProps.listItem`. */
function defaultRenderItem(
  option: FieldOption,
  { selected }: FieldOptionState,
  listItem: Partial<ListItemSlot>,
): ReactNode {
  return (
    <ListItem
      {...listItem}
      icon={option.icon}
      title={option.label}
      // O motivo do `disabled` toma o lugar da descrição.
      description={optionSupport(option)}
      meta={selected ? <KitIcon name="check" className="[&_svg]:size-4!" /> : undefined}
      selected={selected}
      // O `ListItem` esmaece só o título: a descrição (o motivo) fica legível.
      disabled={!!option.disabled}
    />
  );
}

/**
 * Busca no servidor com a resposta mais recente valendo: cada busca ganha um
 * número, e a resposta de número antigo é descartada. `searchSoon` (digitação)
 * espera o `Timing.debounce` (`useDebouncedCallback`) e já marca `loading`, descartando a busca
 * em andamento; `cancel` (lista fechada) desarma a espera, descarta a
 * pendente e tira o `loading`.
 */
function useRemoteSearch(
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
function useOptionLabels(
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
function useWarnUnknownValues(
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
function setNativeValue(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Valor do formulário como lista de `value`, nos dois modos. */
function toValues(value: unknown, multiple: boolean): FieldOptionValue[] {
  if (multiple) return Array.isArray(value) ? value.filter(isOptionValue) : [];
  return isOptionValue(value) && value !== "" ? [value] : [];
}

function isOptionValue(value: unknown): value is FieldOptionValue {
  return typeof value === "string" || typeof value === "number";
}

/** Texto da lista vazia: buscando, erro, texto curto demais ou nada. */
function emptyMessage(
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
type ListOption = FieldOption & { creating?: true };

/** Tira a marca do item "Criar": o que vai para o valor e para a lista é só a opção. */
function toOption({ creating: _creating, ...option }: ListOption): FieldOption {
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
function useCreatableItems({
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

/** Limpar (com valor e `clearable`) e abrir a lista (a seta), na ponta da moldura. */
function BoxAction({ clear, readonly }: { clear: boolean; readonly?: boolean }) {
  const { messages, icons } = useKit();
  return (
    <>
      {clear && (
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
          {icons.clear}
        </ComboboxPrimitive.Clear>
      )}
      {!readonly && (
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
          {icons.dropdown}
        </ComboboxPrimitive.Trigger>
      )}
    </>
  );
}

/** Opção da lista: o papel e o teclado são do Combobox; o desenho, do `renderItem`. */
function OptionItem({
  option,
  renderItem,
  listItem,
  className,
}: {
  option: FieldOption;
  /** O desenho próprio; sem ele, o `ListItem` padrão. */
  renderItem?: FieldOptionRender;
  listItem: Partial<ListItemSlot>;
  className?: string;
}) {
  const supportId = useId();
  const support = optionSupport(option);
  // Com `textValue` (o nome da opção), a linha de apoio do item padrão segue
  // lida pela descrição, numa cópia escondida (o `ListItem` não dá o `id`).
  const describe = !renderItem && support !== undefined && option.textValue !== undefined;
  const draw = (state: { selected: boolean; highlighted: boolean }) => {
    const itemState = {
      selected: state.selected,
      active: state.highlighted,
      disabled: !!option.disabled,
    };
    return renderItem
      ? renderItem(option, itemState)
      : defaultRenderItem(option, itemState, listItem);
  };
  return (
    <ComboboxPrimitive.Item
      value={option}
      disabled={!!option.disabled}
      {...optionNameProps(option, describe ? supportId : undefined)}
      data-slot="autocomplete-field-option"
      className={cn(
        "flex min-h-(--density-option-height) w-full cursor-default items-center rounded-sm px-2 outline-hidden select-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        // O item padrão (`ListItem` com `disabled`) esmaece só o título e
        // deixa o motivo legível; um `renderItem` próprio esmaece inteiro.
        renderItem && "data-disabled:opacity-50",
        className,
      )}
      render={(props, state) => (
        <div {...props}>
          {draw(state)}
          {describe && (
            <span id={supportId} hidden>
              {support}
            </span>
          )}
        </div>
      )}
    />
  );
}

/**
 * As escolhas do `multiple`, um Chip com fechar cada, antes do input. Os
 * chips se registram no `Combobox.Chips`: Backspace no input vazio tira o
 * último, e as setas andam entre os chips.
 */
function ChosenChips({
  selected,
  maxChips,
  readonly,
  chip,
  onRemove,
  text,
  children,
}: {
  selected: readonly FieldOption[];
  text: (option: FieldOption) => string;
  /** As props de cada `Chip`: as do kit somadas ao `slotProps.chip`. */
  chip: Partial<AutocompleteFieldSlotProps["chip"]>;
  /** Quantos chips aparecem; o resto vira o botão "+N" que abre a lista. */
  maxChips?: number;
  readonly?: boolean;
  onRemove: (option: FieldOption) => void;
  children: ReactNode;
}) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const shown = maxChips === undefined ? selected : selected.slice(0, Math.max(0, maxChips));
  const hidden = selected.length - shown.length;
  return (
    <ComboboxPrimitive.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 ps-1.5">
      {shown.map((option) => (
        <ComboboxPrimitive.Chip
          key={optionKey(option.value)}
          className="inline-flex max-w-full rounded-xl focus-visible:focus-outline"
        >
          <Chip
            {...chip}
            closable={!readonly}
            closeLabel={messages.removeOption(text(option))}
            onClose={() => onRemove(option)}
          >
            {option.label}
          </Chip>
        </ComboboxPrimitive.Chip>
      ))}
      {hidden > 0 && (
        <ComboboxPrimitive.Trigger
          render={
            <Button
              variant="tonal"
              color="neutral"
              size="sm"
              aria-label={messages.moreChosen(formatCount(hidden))}
              className="shrink-0 tabular-nums"
            />
          }
        >
          +{formatCount(hidden)}
        </ComboboxPrimitive.Trigger>
      )}
      {children}
    </ComboboxPrimitive.Chips>
  );
}

/** As opções da lista aberta (o painel em volta é o `FieldPopup`). */
function OptionsList({
  labelledBy,
  renderItem,
  listItem,
  className,
}: {
  /** Id do rótulo do campo, que dá nome à lista. */
  labelledBy: string;
  renderItem?: FieldOptionRender;
  listItem: Partial<ListItemSlot>;
  /** A parte `option`. */
  className?: string;
}) {
  const { messages } = useKit();
  return (
    // Nome próprio, do rótulo do campo: o `aria-controls` do input só isenta
    // a lista de nome enquanto ela está aberta, e no fechamento animado ela
    // segue montada sem ele.
    <ComboboxList
      data-slot="autocomplete-field-list"
      aria-labelledby={labelledBy}
      className="[--density-row-padding-y:var(--density-option-padding-y)]"
    >
      {(option: ListOption) =>
        option.creating ? (
          <OptionItem
            key={`create:${option.value}`}
            option={option}
            renderItem={() => (
              <ListItem {...listItem} title={messages.createOption(String(option.label))} />
            )}
            listItem={listItem}
            className={className}
          />
        ) : (
          <OptionItem
            key={optionKey(option.value)}
            option={option}
            renderItem={renderItem}
            listItem={listItem}
            className={className}
          />
        )
      }
    </ComboboxList>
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
 * As `options` fixas aceitam `FieldOption`, textos ou objetos da API (com
 * `optionLabel` e `optionValue`). Opção `disabled` aparece e não se escolhe;
 * o autocomplete não agrupa (`group` vale só no `select`). Com `options` e
 * sem `allowCreate`, valor guardado que não está nelas avisa em
 * desenvolvimento (com `loading`, espera as opções chegarem).
 *
 * O formulário guarda só o `value` (ou a lista deles, com `multiple`), com o
 * tipo original (o número continua número). O rótulo sai das opções já vistas; o valor que nenhuma busca trouxe (edição)
 * pede o rótulo a `loadOption` e, sem ela, aparece como o próprio valor.
 *
 * Com `clearable`, o botão Limpar é o do `Combobox`: além de zerar o valor,
 * ele zera o texto digitado e devolve o foco ao input; a seta que abre a
 * lista fica ao lado dele. Com `options`, `filter` troca o critério de busca
 * (recebe a opção com `description`); com `loadOptions`, `minQueryLength`
 * segura a busca até o texto ter o tamanho dado. Com `multiple`, `maxChips`
 * limita os chips à vista e o resto vira o botão "+N", que abre a lista.
 *
 * O `renderItem` desenha cada opção (com `option.item`, o objeto da API).
 * Rótulo em nó pede `textValue` (o texto do campo e o filtro); com ele, o
 * `textValue` é o nome da opção. `slotProps` alcança o `ListItem` da opção
 * padrão (`listItem`), o `Chip` das escolhas (`chip`) e o popover dos erros
 * (`popover`).
 *
 * A lista aberta se ancora na moldura inteira (com o `prependIcon` e o
 * Limpar) e tem a largura dela. `popupHeader` e `popupFooter` ficam fixos
 * acima e abaixo das opções, fora da lista; o Tab vai do input às ações
 * deles, e Esc ou Shift+Tab voltam ao input. Em função, recebem os
 * `FieldPopupControls` (o texto, `close`, `clear`, que apaga só o texto, e
 * `focusInput`).
 *
 * Partes: as da chave `Field` (`control` é o input da busca) e as próprias
 * (`autocompleteFieldParts`, chave `AutocompleteField`): `popup` (a lista
 * aberta), `popupHeader` e `popupFooter`, `option` (cada opção, em volta do
 * `renderItem`), `chip` (cada escolha do `multiple`) e `empty` (o texto da
 * lista vazia, da busca e do erro). A altura mínima da opção vem de `--density-option-height`
 * e segue a densidade do `<html>`; para trocá-la, use `min-h-*` na parte.
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function AutocompleteFieldRenderer({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<AutocompleteFieldConfig>) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  // As classes e o `slotProps` da chave `AutocompleteField` dos padrões, sob os da config.
  const { classNames: own, slotProps } = useKitDefaults("AutocompleteField", {
    classNames: config.classNames,
    slotProps: config.slotProps,
  });
  const inputProps = useFieldInputProps(slotProps);
  const multiple = config.multiple ?? false;
  const customFilter = config.filter;
  // A moldura inteira (com o ícone e o Limpar) é a âncora do painel.
  const box = useRef<HTMLDivElement>(null);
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
  const actions = useRef<ComboboxPrimitive.Root.Actions | null>(null);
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
  const renderItem = config.renderItem;
  // A opção segue a subárvore: a lista põe o respiro da opção (`--density-option-padding-y`).
  const listItem = slotProps?.listItem ?? {};
  // O chip fica `compact`: vive dentro da moldura do campo, que tem 32px em
  // `compact` na tela larga, e o chip `default` estouraria a moldura.
  const chip = mergeSlotProps<AutocompleteFieldSlotProps["chip"]>(
    { density: "compact", className: own?.chip },
    slotProps?.chip,
  );

  const input = (
    <ComboboxPrimitive.Input
      render={<Input />}
      ref={setInput}
      {...fieldControlAttrs(busy)}
      {...inputProps}
      id={id}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      aria-required={required || undefined}
      placeholder={
        multiple && values.length > 0
          ? undefined
          : (config.placeholder ?? messages.searchPlaceholder)
      }
      aria-invalid={!!error || undefined}
      aria-describedby={describedBy(id, { hint: config.hint, error })}
      className={cn(
        fieldControlClass,
        // Com chips, o input parado e vazio não ocupa a linha (numa linha
        // estreita ele quebrava sozinho e deixava uma faixa vazia sob os
        // chips); com foco ou texto, abre 4rem para digitar; sem chip, o
        // placeholder fica com o respiro de sempre. A base é fixa, no
        // lugar do `flex-1`: com `0%`, o `w-full` do input venceria.
        multiple &&
          (text === "" && values.length > 0
            ? "flex-[1_1_0px] px-0 focus:flex-[1_1_4rem] focus:px-1"
            : "flex-[1_1_4rem] px-1"),
        classNames?.control,
      )}
    />
  );

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        ref={box}
        {...fieldBoxStyle(config)}
        loading={busy}
        readonly={readonly}
        disabled={disabled}
        open={popupOpen}
        className={classNames?.box}
      >
        <Combobox<FieldOption, boolean>
          multiple={multiple}
          defaultOpen={startOpen}
          actionsRef={actions}
          items={items}
          // Com `loadOptions`, quem filtra é o servidor; o `filter` próprio recebe
          // a opção normalizada, e o item "Criar" passa sempre.
          filter={
            config.loadOptions
              ? null
              : customFilter
                ? (option: ListOption, query: string) =>
                    !!option.creating || customFilter(option, query)
                : undefined
          }
          value={multiple ? selected : (selected[0] ?? null)}
          onValueChange={(next: ListOption | ListOption[] | null) => {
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
          itemToStringLabel={textOfOption}
          isItemEqualToValue={(a: FieldOption, b: FieldOption) => sameOptionValue(a.value, b.value)}
          readOnly={readonly}
          disabled={disabled}
          onOpenChange={(open, details) => {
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
          }}
        >
          <div className="flex min-w-0 flex-1 items-stretch">
            {multiple ? (
              <ChosenChips
                selected={selected}
                maxChips={maxChips}
                readonly={readonly || disabled}
                chip={chip}
                text={textOfOption}
                onRemove={(option) => {
                  commit(selected.filter((item) => !sameOptionValue(item.value, option.value)));
                  localInput.current?.focus();
                }}
              >
                {input}
              </ChosenChips>
            ) : (
              input
            )}
            <BoxAction
              clear={clearable && !readonly && !disabled && values.length > 0}
              readonly={readonly || disabled}
            />
          </div>
          <FieldPopup
            slot="autocomplete-field"
            anchor={box}
            inputRef={localInput}
            header={config.popupHeader}
            footer={config.popupFooter}
            controls={popupControls}
            empty={emptyText}
            classNames={own}
          >
            <OptionsList
              labelledBy={labelId(id)}
              renderItem={renderItem}
              listItem={listItem}
              className={own?.option}
            />
          </FieldPopup>
        </Combobox>
      </FieldBox>
    </FieldFrame>
  );
}

// Vazio estável do modo `multiple`: o mesmo array a cada render.
const noItems: FieldOptionValue[] = [];

type AutocompleteBaseProps<V, T> = Omit<
  ConventionalProps<AutocompleteFieldConfig, V>,
  "options" | "optionLabel" | "optionValue" | "multiple" | "renderItem"
> &
  FieldOptionAccessors<T> & {
    options?: FieldOptions<T>;
    /** Desenha cada opção da lista; `option.item` é o objeto da API. Ver `FieldOptionRender`. */
    renderItem?: FieldOptionRender<T>;
  };

/**
 * Props do `AutocompleteField`: o valor é o `value` da opção (texto ou
 * número, com o tipo original) ou `null`, ou a lista deles com
 * `multiple: true`. União discriminada por `multiple`, para o `onChange` ter
 * o tipo certo sem cast. `T` é o item de `options` quando são objetos da API:
 * `optionLabel` e `optionValue` conferem as chaves dele. `V` é o tipo do
 * valor, inferido do `value`, do `defaultValue` ou do `onChange`.
 */
export type AutocompleteFieldProps<T = unknown, V extends FieldOptionValue = FieldOptionValue> =
  | (AutocompleteBaseProps<V | null, T> & { multiple?: false })
  | (AutocompleteBaseProps<V[], T> & { multiple: true });

/**
 * Opção buscável de uma lista longa fora do `FormBuilder`. Com `multiple`, o
 * valor é a lista dos `value` (`[]` sem escolha); sem ele, um `value` ou
 * `null`. Controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <AutocompleteField label="Cliente" options={[{ value: "c1", label: "Padaria Estrela" }]} />
 */
export function AutocompleteField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: AutocompleteFieldProps<T, V>,
): ReactElement {
  type Value = FieldOptionValue | FieldOptionValue[] | null;
  // As duas formas do valor dividem o mesmo renderizador; o cast só junta a
  // união, e o `multiple` decide o vazio. A segurança de tipos vem da união
  // pública (`AutocompleteFieldProps`), não deste cast interno.
  return (
    <AutocompleteFieldRenderer
      {...useConventionalField<AutocompleteFieldConfig, Value>(
        "autocomplete",
        props as unknown as ConventionalProps<AutocompleteFieldConfig, Value>,
        props.multiple ? noItems : null,
      )}
    />
  );
}
