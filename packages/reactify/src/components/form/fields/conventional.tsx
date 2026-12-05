import { useId, type Ref } from "react";

import type { FieldConfig, FieldRendererProps, FieldType, FieldUploads } from "../field-types";
import type { KitCommonProps } from "../../../lib/kit-defaults";
import { useHideClass } from "../../../lib/responsive-classes";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { useUploadStore } from "../use-upload-store";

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
  | "component"
  | "customErrorHandling"
  | "disabled"
  | "readonly";

// O que o `onChange` entrega: o valor sem `null`, mais `undefined` quando o
// campo pode esvaziar (o tipo do valor aceita `null`).
type ChangeValue<V> = null extends V ? NonNullable<V> | undefined : V;

/**
 * Props de um campo convencional: a config do tipo (sem as chaves do
 * formulário) mais o contrato de valor. Controlado quando a prop `value` está
 * presente, mesmo `undefined` (o `{...field}` do `Controller` sem
 * `defaultValues` já nasce controlado); não controlado parte do
 * `defaultValue`. O `onChange` recebe o valor, não o evento, como o
 * `field.onChange` do react-hook-form.
 */
export type ConventionalProps<C extends FieldConfig, V> = Omit<C, FormOnlyKeys> &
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
    /** Chega ao controle: o foco no primeiro erro (`Controller`) usa. */
    ref?: Ref<HTMLElement>;
  };

// Nome de cada componente convencional, para o aviso de troca de modo.
const componentNames: Record<FieldType, string> = {
  text: "TextField",
  textarea: "TextareaField",
  number: "NumberField",
  currency: "CurrencyField",
  otp: "OtpField",
  select: "SelectField",
  autocomplete: "AutocompleteField",
  checkbox: "CheckboxField",
  switch: "SwitchField",
  radio: "RadioField",
  slider: "SliderField",
  date: "DateField",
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
    ...rest
  } = props;
  // O campo convencional não lê `KitDefaults` na raiz: o `hide` é só o da instância.
  const hidden = useHideClass(hide, `${componentNames[type]}.hide`);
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

  return {
    config: { ...rest, type, name: name ?? id } as unknown as C,
    id,
    value: current === null ? undefined : current,
    onChange: (next) => setCurrent((next === undefined ? empty : next) as V),
    onBlur: onBlur ?? noBlur,
    inputRef: ref ?? null,
    disabled: disabled ?? false,
    readonly: readonly ?? false,
    required: required ?? false,
    className: hidden ? cn(className, hidden) : className,
    error: errorList(error),
    uploads: noUploads,
  };
}
