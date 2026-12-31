import {
  createContext,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";

import type {
  FieldConfig,
  FieldOption,
  FieldOptionAccessors,
  FieldOptionRender,
  FieldOptionValue,
  FieldOptions,
  FieldRendererProps,
  SelectFieldPart,
  SelectFieldSlotProps,
} from "../field-types";
import {
  configOptions,
  findOption,
  optionKey,
  optionNameProps,
  optionSupport,
  optionText,
  warnUnknownValue,
} from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../primitives/select";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { ListItem } from "../../data/list/list-item";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { warnOnce } from "../../../lib/dev-warning";
import { useFormat } from "../../../lib/use-format";
import { useElementMeasure } from "../../../lib/resize-store";
import { OptionGroupLabel, optionGroupKey, type OptionGroup } from "./option-group";

const measureWidth = (element: Element) => element.clientWidth;

/**
 * O texto do gatilho, com reticências quando não cabe. No `multiple`, se os
 * rótulos não cabem, a contagem ("3 selecionadas") toma o lugar deles: nada
 * se corta em silêncio. A largura natural dos rótulos é medida enquanto eles
 * estão à vista e guardada; com a contagem à vista, só a largura da caixa
 * muda, e os rótulos voltam quando ela passa a comportá-los.
 */
export function SelectSummary({ text, fallback }: { text: ReactNode; fallback?: string }) {
  const [box, setBox] = useState<HTMLSpanElement | null>(null);
  const [full, setFull] = useState<HTMLSpanElement | null>(null);
  const boxWidth = useElementMeasure(box, measureWidth, 0);
  const textKey = typeof text === "string" ? text : "";
  const [natural, setNatural] = useState<{ key: string; width: number } | null>(null);
  // Texto novo invalida a medida guardada: os rótulos voltam e medem de novo.
  const naturalWidth = natural?.key === textKey ? natural.width : undefined;
  const swap = fallback !== undefined && naturalWidth !== undefined && naturalWidth > boxWidth + 1;
  useLayoutEffect(() => {
    if (!full) return;
    const width = full.scrollWidth;
    setNatural((current) =>
      current?.key === textKey && current.width === width ? current : { key: textKey, width },
    );
  }, [full, textKey, boxWidth]);
  return (
    <span ref={setBox} className="flex min-w-0 flex-1">
      {swap ? (
        <span className="truncate">{fallback}</span>
      ) : (
        <span ref={setFull} className="truncate">
          {text}
        </span>
      )}
    </span>
  );
}

export type SelectFieldConfig = Extract<FieldConfig, { type: "select" }>;

/** Quantos rótulos o gatilho do `multiple` mostra antes do "+N", sem `maxLabels`. */
const DEFAULT_MAX_LABELS = 2;

/** O `maxLabels` em vigor: o pedido, se for inteiro de 1 para cima; senão o padrão, com aviso. */
export function visibleLabels(maxLabels: number | undefined, where: string): number {
  if (maxLabels === undefined) return DEFAULT_MAX_LABELS;
  if (Number.isInteger(maxLabels) && maxLabels >= 1) return maxLabels;
  warnOnce(
    `${where}: \`maxLabels\` precisa ser um inteiro de 1 para cima (veio ${String(maxLabels)}); ` +
      `usando ${DEFAULT_MAX_LABELS}.`,
  );
  return DEFAULT_MAX_LABELS;
}

/** Valor guardado como lista, nos dois modos; `undefined` e `null` são vazio. */
function storedValues(value: unknown, multiple: boolean): unknown[] {
  if (multiple) return Array.isArray(value) ? value : [];
  return value === undefined || value === null ? [] : [value];
}

/** Seção da lista: as opções sem grupo ou as de um grupo, na ordem da primeira aparição. */
interface OptionSection {
  /** A chave do grupo (`optionGroupKey`); sem grupo, `undefined`. */
  key?: string;
  group?: OptionGroup;
  options: FieldOption[];
}

function sectionsOf(options: readonly FieldOption[]): OptionSection[] {
  const sections: OptionSection[] = [];
  for (const option of options) {
    const key = optionGroupKey(option.group);
    const section = sections.find((item) => item.key === key);
    if (section) section.options.push(option);
    // Grupo sem chave (nó sem `textValue`, já avisado) fica sem cabeçalho.
    else
      sections.push({
        key,
        group: key === undefined ? undefined : option.group,
        options: [option],
      });
  }
  return sections;
}

/** O destaque da opção, que o Base UI dá no `render` do item; lido pelo `renderItem`. */
const OptionHighlight = createContext(false);

/** O conteúdo do `renderItem`, com o destaque lido do item que o envolve. */
function RenderedOption({
  option,
  render,
  selected,
}: {
  option: FieldOption;
  render: FieldOptionRender;
  selected: boolean;
}) {
  const active = use(OptionHighlight);
  return <>{render(option, { selected, active, disabled: !!option.disabled })}</>;
}

type ListItemSlot = SelectFieldSlotProps["listItem"];

function OptionItem({
  option,
  text,
  selected,
  renderItem,
  listItem,
  className,
}: {
  option: FieldOption;
  /** O texto da opção (`optionText`): a busca por letra do Base UI. */
  text: string;
  selected: boolean;
  renderItem?: FieldOptionRender;
  /** As props do `ListItem` padrão: as do `slotProps.listItem` (a opção segue a densidade da subárvore). */
  listItem: Partial<ListItemSlot>;
  className?: string;
}) {
  const supportId = useId();
  const support = optionSupport(option);
  // Com `textValue` (o nome), a linha de apoio do item padrão segue lida pela
  // descrição, numa cópia escondida (o `ListItem` não dá o `id`).
  const describe = !renderItem && support !== undefined && option.textValue !== undefined;
  return (
    <SelectItem
      value={optionKey(option.value)}
      label={text}
      disabled={!!option.disabled}
      {...optionNameProps(option, describe ? supportId : undefined)}
      data-slot="select-field-option"
      className={cn(
        "min-h-(--density-option-height)",
        // O texto da opção quebra a linha (o motivo longo não estoura em 390px).
        "[&>span:first-child]:min-w-0 [&>span:first-child]:whitespace-normal",
        // O item padrão (`ListItem` com `disabled`) esmaece só o título e deixa
        // o motivo legível; um `renderItem` próprio esmaece inteiro.
        !renderItem && "data-disabled:opacity-100",
        className,
      )}
      render={(props, state) => (
        <OptionHighlight value={state.highlighted}>
          <div {...props} />
        </OptionHighlight>
      )}
    >
      {renderItem ? (
        <RenderedOption option={option} render={renderItem} selected={selected} />
      ) : (
        <>
          <ListItem
            {...listItem}
            icon={option.icon}
            title={option.label}
            description={support}
            disabled={!!option.disabled}
          />
          {describe && (
            <span id={supportId} hidden>
              {support}
            </span>
          )}
        </>
      )}
    </SelectItem>
  );
}

/** A lista aberta: as opções sem grupo e os grupos, com as partes de cada um. */
function SelectOptions({
  options,
  chosen,
  multiple,
  where,
  config,
  classNames,
}: {
  options: readonly FieldOption[];
  chosen: readonly FieldOption[];
  multiple: boolean;
  /** O campo, no aviso de rótulo sem texto. */
  where: string;
  config: SelectFieldConfig;
  classNames?: ClassNames<SelectFieldPart>;
}) {
  // A opção segue a subárvore: a lista põe o respiro da opção (`--density-option-padding-y`).
  const listItem: Partial<ListItemSlot> = config.slotProps?.listItem ?? {};
  const renderOption = (option: FieldOption) => (
    <OptionItem
      key={optionKey(option.value)}
      option={option}
      text={optionText(option, where)}
      selected={chosen.includes(option)}
      renderItem={config.renderItem}
      listItem={listItem}
      className={classNames?.option}
    />
  );
  return (
    // Com `multiple`, a lista não se alinha à escolha (são várias).
    <SelectContent
      data-slot="select-field-popup"
      className={cn("[--density-row-padding-y:var(--density-option-padding-y)]", classNames?.popup)}
      alignItemWithTrigger={!multiple}
    >
      {sectionsOf(options).map((section) =>
        section.group === undefined ? (
          section.options.map(renderOption)
        ) : (
          <SelectGroup
            key={`group:${section.key}`}
            data-slot="select-field-group"
            className={classNames?.group}
          >
            <SelectLabel
              data-slot="select-field-group-label"
              className={cn("text-meta font-medium", classNames?.groupLabel)}
            >
              <OptionGroupLabel group={section.group} />
            </SelectLabel>
            {section.options.map(renderOption)}
          </SelectGroup>
        ),
      )}
    </SelectContent>
  );
}

/**
 * O texto do gatilho: os primeiros rótulos (`maxLabels`) e "+N", ou o
 * placeholder; no `multiple` com mais de um, a contagem que toma o lugar
 * quando não cabe.
 */
function useSummary(
  chosen: readonly FieldOption[],
  where: string,
  placeholder: string | undefined,
  multiple: boolean,
  maxLabels: number | undefined,
) {
  const visible = visibleLabels(maxLabels, where);
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const labels = chosen.map((option) => optionText(option, where));
  const rest = labels.length - visible;
  const shown = labels.slice(0, visible).join(", ");
  const summary: ReactNode =
    labels.length === 0
      ? (placeholder ?? messages.selectPlaceholder)
      : rest > 0
        ? messages.selectedMore(shown, formatCount(rest))
        : shown;
  const fallback =
    multiple && labels.length > 1 ? messages.selectedCount(labels.length) : undefined;
  return { summary, fallback };
}

/**
 * Escolha numa lista curta e fixa, sobre o `Select` do Base UI.
 *
 * As `options` aceitam `FieldOption`, textos ou objetos da API (com
 * `optionLabel` e `optionValue`). O formulário guarda o `value` original (o
 * número continua número, e as opções `42` e `"42"` são duas); o Base UI
 * recebe só a chave em texto, por dentro, e o envio nativo leva o valor.
 * Valor guardado que não está nas opções avisa em desenvolvimento e o campo
 * fica vazio (com `loading`, espera as opções chegarem).
 *
 * Com `multiple`, o valor é a lista na ordem da escolha. Com `clearable`, o
 * "Limpar" da moldura esvazia o campo (`undefined` no formulário; `[]` com
 * `multiple`, como desmarcar uma a uma) e devolve o foco ao gatilho.
 *
 * O `renderItem` desenha o conteúdo de cada opção (com `option.item`, o
 * objeto da API); o papel, o teclado e o ✓ da escolhida seguem do campo.
 * Rótulo em nó pede `textValue` (gatilho e busca por letra). A opção com
 * motivo no `disabled` mostra o motivo, legível, sob o rótulo.
 *
 * Partes: as da chave `Field` (`control` é o gatilho dentro da moldura) e as
 * próprias (`selectFieldParts`, chave `SelectField`): `popup` (a lista
 * aberta), `option` (cada opção), `group` e `groupLabel` (o grupo e o
 * cabeçalho dele). A opção padrão é um `ListItem` (ícone, rótulo e a
 * descrição ou o motivo) com o respiro da opção, que o `slotProps.listItem`
 * alcança. A altura mínima da opção vem de `--density-option-height` e segue
 * a densidade do `<html>` (a lista abre em portal); para trocá-la, use
 * `min-h-*` na parte `option`. Com `multiple`, o gatilho mostra `maxLabels`
 * rótulos antes do "+N" (padrão 2, ou o da chave `SelectField`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function SelectFieldRenderer({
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
}: FieldRendererProps<SelectFieldConfig>) {
  const classNames = useFieldClassNames(config.classNames);
  // As classes e o `slotProps` da chave `SelectField` dos padrões, sob os da config.
  const {
    classNames: own,
    slotProps,
    maxLabels,
  } = useKitDefaults("SelectField", {
    classNames: config.classNames,
    slotProps: config.slotProps,
    maxLabels: config.maxLabels,
  });
  const clearable = useFieldClearable(config.clearable);
  const multiple = config.multiple ?? false;
  const { options: list, optionLabel, optionValue, name } = config;
  // Normaliza só quando a lista ou a leitura mudam.
  const options = useMemo(
    () => configOptions({ options: list, optionLabel, optionValue }, "SelectField", name),
    [list, optionLabel, optionValue, name],
  );
  const stored = storedValues(value, multiple);
  const chosen = stored.flatMap((item) => findOption(options, item) ?? []);
  // `""` vazio de um campo de texto não é valor estranho, salvo se for opção.
  const unknown = stored.filter((item) => item !== "" && !findOption(options, item));
  const unknownKey = JSON.stringify(unknown);

  useEffect(() => {
    if (config.loading) return;
    for (const item of JSON.parse(unknownKey) as unknown[]) {
      warnUnknownValue("SelectField", config.name, item);
    }
  }, [unknownKey, config.loading, config.name]);

  const fromKey = (key: string): FieldOptionValue | undefined =>
    options.find((option) => optionKey(option.value) === key)?.value;

  const where = `SelectField "${name}"`;
  const { summary, fallback } = useSummary(chosen, where, config.placeholder, multiple, maxLabels);

  const keys = chosen.map((option) => optionKey(option.value));
  const selectProps = {
    disabled,
    readOnly: readonly,
    inputRef: inputRef as Ref<HTMLInputElement>,
    defaultOpen: !!config.defaultOpen && !readonly && !disabled,
  };

  const trigger = (
    <SelectTrigger
      // O gatilho é o `Select` do primitivo (subpeça), com o nome dele.
      {...fieldControlAttrs(config.loading, "select-trigger")}
      id={id}
      onBlur={onBlur}
      aria-required={required || undefined}
      aria-invalid={!!error || undefined}
      aria-describedby={describedBy(id, { hint: config.hint, error })}
      // A altura do `data-size` do primitivo vence `h-auto` na
      // especificidade: anula na mesma variante para o gatilho preencher a
      // moldura. Sem o `py-2` do primitivo, a altura é a da densidade.
      className={cn(fieldControlClass, "py-0 data-[size=default]:h-auto", classNames?.control)}
    >
      <SelectValue className="min-w-0">
        {() => <SelectSummary text={summary} fallback={fallback} />}
      </SelectValue>
    </SelectTrigger>
  );

  const content = (
    <SelectOptions
      options={options}
      chosen={chosen}
      multiple={multiple}
      where={where}
      config={{ ...config, slotProps }}
      classNames={own}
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
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        className={classNames?.box}
        onClear={
          // No `multiple`, o vazio é a lista vazia, como desmarcar uma a uma.
          clearable && !readonly && chosen.length > 0
            ? () => onChange(multiple ? [] : undefined)
            : undefined
        }
      >
        {multiple ? (
          <Select
            {...selectProps}
            multiple
            value={keys}
            onValueChange={(next) =>
              onChange(
                next.flatMap((key) => {
                  const picked = fromKey(key);
                  return picked === undefined ? [] : [picked];
                }),
              )
            }
          >
            {trigger}
            {content}
            {/* O envio nativo: um input por valor escolhido, com o valor da
                opção. Os do Base UI teriam o valor em texto como `key`, e as
                opções 42 e "42", juntas, repetiriam a chave. */}
            {chosen.map((option) => (
              <input
                key={optionKey(option.value)}
                type="hidden"
                name={config.name}
                value={String(option.value)}
                disabled={disabled}
              />
            ))}
          </Select>
        ) : (
          <Select
            {...selectProps}
            name={config.name}
            // O envio nativo do `<form>` leva o valor da opção, não a chave interna.
            itemToStringValue={(key: string) => String(fromKey(key) ?? key)}
            value={keys[0] ?? null}
            onValueChange={(next) => onChange(next === null ? undefined : fromKey(next))}
          >
            {trigger}
            {content}
          </Select>
        )}
      </FieldBox>
    </FieldFrame>
  );
}

/** As props de opções do campo convencional, com o tipo do item inferido. */
type OptionProps<T> = FieldOptionAccessors<T> & {
  options: FieldOptions<T>;
  /**
   * Desenha o conteúdo de cada opção; `option.item` é o objeto da API (com
   * `optionLabel`/`optionValue`). Ver `FieldOptionRender`.
   *
   * @example
   * renderItem={(option, { selected }) => (
   *   <ListItem density="compact" media={<Avatar name={String(option.label)} size="sm" />}
   *     title={option.label} description={option.item?.cidade} selected={selected} />
   * )}
   */
  renderItem?: FieldOptionRender<T>;
};

type SelectBaseProps<V, T> = Omit<
  ConventionalProps<SelectFieldConfig, V>,
  "options" | "optionLabel" | "optionValue" | "multiple" | "renderItem"
> &
  OptionProps<T>;

/**
 * Props do `SelectField`: a config do tipo `select` mais o contrato de valor.
 * Sem `multiple`, um `value` ou `null`; com `multiple: true`, a lista dos
 * `value` (`[]` sem escolha). `T` é o item de `options` quando são objetos
 * da API: `optionLabel` e `optionValue` conferem as chaves dele. `V` é o
 * tipo do valor (texto ou número), inferido do `value`, do `defaultValue` ou
 * do `onChange` (`useState<string>` dá `string`).
 */
export type SelectFieldProps<T = unknown, V extends FieldOptionValue = FieldOptionValue> =
  | (SelectBaseProps<V | null, T> & { multiple?: false })
  | (SelectBaseProps<V[], T> & { multiple: true });

// Vazio estável do modo `multiple`: o mesmo array a cada render.
const noItems: FieldOptionValue[] = [];

/**
 * Uma opção (ou várias, com `multiple`) de uma lista curta fora do
 * `FormBuilder`. O valor é o `value` da opção, com o tipo original (`null`
 * sem escolha; `[]` com `multiple`); controlado com `value`, não controlado
 * com `defaultValue`.
 *
 * @example <SelectField label="Situação" options={["Aberto", "Pago"]} />
 */
export function SelectField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: SelectFieldProps<T, V>,
): ReactElement {
  type Value = FieldOptionValue | FieldOptionValue[] | null;
  // As duas formas do valor dividem o mesmo renderizador; o cast só junta a
  // união, e o `multiple` decide o vazio. A segurança de tipos vem da união
  // pública (`SelectFieldProps`), não deste cast interno.
  return (
    <SelectFieldRenderer
      {...useConventionalField<SelectFieldConfig, Value>(
        "select",
        props as unknown as ConventionalProps<SelectFieldConfig, Value>,
        props.multiple ? noItems : null,
      )}
    />
  );
}
