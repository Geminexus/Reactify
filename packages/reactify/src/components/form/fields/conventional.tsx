import { useId, type ComponentPropsWithoutRef, type Ref } from "react";

import type {
  FieldConfig,
  FieldRendererProps,
  FieldRootProps,
  FieldType,
  FieldUploads,
} from "../field-types";
import type { Responsive } from "../../../lib/breakpoints";
import type { KitCommonProps } from "../../../lib/kit-defaults";
import { useHideClass } from "../../../lib/responsive-classes";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { useUploadStore } from "../use-upload-store";
import { useFieldWidth } from "./field-width";

/**
 * Chaves da config que só fazem sentido dentro do `FormBuilder` (posição na
 * grade, visibilidade, campo próprio) ou que o campo convencional recebe com
 * outra forma (`name`, `disabled`, `readonly` e `className` viram props).
 */
type FormOnlyKeys =
  | "type"
  | "name"
  | "className"
  | "colSpan"
  | "show"
  | "required"
  | "component"
  | "customErrorHandling"
  | "disabled"
  | "readonly";

// O que o `onChange` entrega: o valor sem `null`, mais `undefined` quando o
// campo pode esvaziar (o tipo do valor aceita `null`).
type ChangeValue<V> = null extends V ? NonNullable<V> | undefined : V;

/** As props próprias de um campo convencional: a config do tipo e o contrato de valor. */
type ConventionalOwnProps<C extends FieldConfig, V> = Omit<C, FormOnlyKeys> &
  KitCommonProps & {
    /** `id` do controle; sem ele, um gerado (`useId`). */
    id?: string;
    /** `name` do controle; sem ele, o `id`. */
    name?: string;
    /** Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. */
    value?: V | null;
    /** Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. */
    defaultValue?: V | null;
    /**
     * Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos
     * que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`,
     * como o `FormBuilder` e o `.optional()` do schema esperam.
     */
    onChange?: (value: ChangeValue<V>) => void;
    onBlur?: () => void;
    /** Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". */
    error?: string | readonly string[];
    disabled?: boolean;
    readonly?: boolean;
    /** Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. */
    required?: boolean;
    /** Classes da raiz do campo. */
    className?: string;
    /**
     * Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a
     * linha toda), `"auto"` (o tamanho natural do controle, para uma fileira
     * ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS
     * (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint
     * (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou
     * contêiner); abaixo do primeiro breakpoint dado, a linha toda. No
     * `FormBuilder`, a largura é a do `colSpan`.
     *
     * @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} />
     */
    width?: Responsive<string>;
    /** Chega ao controle: o foco no primeiro erro (`Controller`) usa. */
    ref?: Ref<HTMLElement>;
  };

/**
 * Props de um campo convencional: a config do tipo (sem as chaves do
 * formulário) mais o contrato de valor. Controlado quando a prop `value` está
 * presente, mesmo `undefined` (o `{...field}` do `Controller` sem
 * `defaultValues` já nasce controlado); não controlado parte do
 * `defaultValue`. O `onChange` recebe o valor, não o evento, como o
 * `field.onChange` do react-hook-form. As props nativas e os eventos
 * (`data-testid`, `aria-*`, `onPointerEnter`, `style`) vão à raiz do campo; a
 * `ref` vai ao controle.
 */
export type ConventionalProps<C extends FieldConfig, V> = ConventionalOwnProps<C, V> &
  Omit<ComponentPropsWithoutRef<"div">, keyof ConventionalOwnProps<C, V> | "children">;

/** Toda chave de qualquer config de campo (a união inteira de `FieldConfig`). */
type ConfigKey = FieldConfig extends infer C ? (C extends unknown ? keyof C : never) : never;

/**
 * As chaves da config, em tempo de execução: o resto das props do campo
 * convencional (`data-*`, `aria-*`, eventos, `style`) vai à raiz. O `Record`
 * obriga a lista a seguir a `FieldConfig`: chave nova que falta não compila.
 */
const configKeys: Record<ConfigKey, true> = {
  type: true,
  name: true,
  className: true,
  classNames: true,
  slotProps: true,
  label: true,
  hint: true,
  labelPlacement: true,
  placeholder: true,
  colSpan: true,
  show: true,
  required: true,
  disabled: true,
  readonly: true,
  component: true,
  customErrorHandling: true,
  variant: true,
  density: true,
  rounded: true,
  prependIcon: true,
  appendIcon: true,
  slots: true,
  loading: true,
  clearable: true,
  counter: true,
  prefix: true,
  suffix: true,
  min: true,
  max: true,
  step: true,
  mask: true,
  preserveMask: true,
  inputType: true,
  autoComplete: true,
  rows: true,
  maxRows: true,
  submitOnEnter: true,
  controls: true,
  precision: true,
  currency: true,
  length: true,
  pattern: true,
  masked: true,
  onComplete: true,
  submitOnComplete: true,
  multiple: true,
  options: true,
  optionLabel: true,
  optionValue: true,
  renderItem: true,
  defaultOpen: true,
  filter: true,
  loadOptions: true,
  loadOption: true,
  minQueryLength: true,
  maxChips: true,
  maxLabels: true,
  changeOnSelect: true,
  separator: true,
  loadChildren: true,
  leafOnly: true,
  searchable: true,
  defaultExpanded: true,
  allowCreate: true,
  popupHeader: true,
  popupFooter: true,
  items: true,
  onItemRemove: true,
  emptyText: true,
  backdrop: true,
  onQueryChange: true,
  debounce: true,
  onSelect: true,
  itemProps: true,
  inline: true,
  selectAll: true,
  marks: true,
  snap: true,
  range: true,
  presets: true,
  showValue: true,
  formatValue: true,
  orientation: true,
  scale: true,
  isDateDisabled: true,
  holidays: true,
  valueFormat: true,
  seconds: true,
  showWeekNumber: true,
  hourCycle: true,
  suggestions: true,
  allowCustom: true,
  unique: true,
  separators: true,
  transform: true,
  validate: true,
  format: true,
  alpha: true,
  swatches: true,
  swatchesOnly: true,
  eyeDropper: true,
  revealable: true,
  layout: true,
  indicatorPlacement: true,
  accept: true,
  maxSize: true,
  maxFiles: true,
  upload: true,
  triggers: true,
};

/** Separa a config do campo das props nativas da raiz. */
function splitRootProps(rest: Record<string, unknown>) {
  const config: Record<string, unknown> = {};
  const root: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rest)) {
    if (Object.hasOwn(configKeys, key)) config[key] = value;
    else root[key] = value;
  }
  return { config, root: root as FieldRootProps };
}

// Nome de cada componente convencional, para o aviso de troca de modo.
const componentNames: Record<FieldType, string> = {
  text: "TextField",
  textarea: "TextareaField",
  number: "NumberField",
  currency: "CurrencyField",
  otp: "OtpField",
  tags: "TagsField",
  mentions: "MentionsField",
  color: "ColorField",
  select: "SelectField",
  cascade: "CascadeField",
  "tree-select": "TreeSelectField",
  autocomplete: "AutocompleteField",
  search: "SearchField",
  checkbox: "CheckboxField",
  switch: "SwitchField",
  radio: "RadioField",
  slider: "SliderField",
  date: "DateField",
  datetime: "DateTimeField",
  time: "TimeField",
  month: "MonthField",
  year: "YearField",
  week: "WeekField",
  secret: "SecretField",
  file: "FileField",
};

/**
 * Envio de arquivos que não existe: quem não guarda envio (filtro de tabela,
 * campo convencional fora do `FileField`) não sobe nada e não bloqueia nada.
 */
export const noUploads: FieldUploads = {
  states: new Map(),
  start: () => {
    throw new Error("Este campo não envia arquivos.");
  },
  keepOnly: () => {},
};

/**
 * O envio de arquivos do campo convencional fora do `FormBuilder`: o estado
 * de cada `File` mora no próprio campo (sem formulário para guardá-lo), e
 * `keepOnly` guarda só os arquivos que o campo mostra.
 */
export function useLocalUploads(): FieldUploads {
  const { states, start, keepOnly } = useUploadStore();
  return { states, start, keepOnly };
}

const noBlur = () => {};

function errorList(error: string | readonly string[] | undefined): string[] | undefined {
  if (error === undefined || error === "") return undefined;
  if (typeof error === "string") return [error];
  return error.length > 0 ? [...error] : undefined;
}

/**
 * Traduz as props de um campo convencional para as do renderizador que o
 * `FormBuilder` usa: uma implementação só por tipo. `empty` é o vazio do
 * campo (`""`, `null`, `[]`…), nunca `undefined`: o renderizador fala
 * `undefined` e o campo, `empty`.
 */
export function useConventionalField<C extends FieldConfig, V>(
  type: C["type"],
  props: ConventionalProps<C, V>,
  empty: V,
): FieldRendererProps<C> {
  const {
    id: givenId,
    name,
    value,
    defaultValue,
    onChange,
    onBlur,
    error,
    disabled,
    readonly,
    required,
    className,
    ref,
    hide,
    width,
    ...rest
  } = props;
  // O campo convencional não lê `KitDefaults` na raiz: o `hide` é só o da instância.
  const hidden = useHideClass(hide, `${componentNames[type]}.hide`);
  const sized = useFieldWidth(width, `${componentNames[type]}.width`);
  const generatedId = useId();
  const id = givenId ?? generatedId;
  // Controlado pela presença da prop: `value={undefined}` já é controlado.
  const controlled = "value" in props;
  const [current, setCurrent] = useControllableState<V>({
    value: controlled ? (value ?? empty) : undefined,
    defaultValue: defaultValue ?? empty,
    // O vazio guardado (`null`) sai como `undefined`: um contrato só com o
    // `FormBuilder`.
    onChange: onChange
      ? (next) => onChange((next === null ? undefined : next) as ChangeValue<V>)
      : undefined,
    name: `${componentNames[type]}.value`,
  });

  const split = splitRootProps(rest);
  return {
    config: { ...split.config, type, name: name ?? id } as unknown as C,
    rootProps: sized.style
      ? { ...split.root, style: { ...sized.style, ...split.root.style } }
      : split.root,
    id,
    value: current === null ? undefined : current,
    onChange: (next) => setCurrent((next === undefined ? empty : next) as V),
    onBlur: onBlur ?? noBlur,
    inputRef: ref ?? null,
    disabled: disabled ?? false,
    readonly: readonly ?? false,
    required: required ?? false,
    className: cn(sized.className, className, hidden) || undefined,
    error: errorList(error),
    uploads: noUploads,
  };
}
