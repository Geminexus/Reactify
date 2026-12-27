import { isValidElement, type ReactNode } from "react";

import type { FieldOption, FieldOptionGroup, FieldOptionValue, FieldOptions } from "./field-types";
import { warnOnce } from "../../lib/dev-warning";
import { textOf } from "../../lib/item-text";

type Accessor<T, R> = keyof T | ((item: T) => R);

function read<T, R>(item: T, accessor: Accessor<T, R>): unknown {
  return typeof accessor === "function" ? accessor(item) : item[accessor];
}

/** Nó que o kit desenha como conteúdo (texto, número ou elemento). */
function isNode(value: unknown): value is ReactNode {
  return typeof value === "string" || typeof value === "number" || isValidElement(value);
}

/**
 * O cabeçalho de grupo em nó (`FieldOptionGroup`). Sem `textValue` em texto,
 * passa adiante: o `optionGroupKey` avisa em dev e deixa a opção sem grupo.
 */
function isOptionGroup(value: unknown): value is FieldOptionGroup {
  return typeof value === "object" && value !== null && "label" in value;
}

/**
 * Copia `textValue`, `description`, `icon`, `disabled` e `group` do item, quando têm
 * o tipo certo.
 */
function extras(item: Record<string, unknown>): Partial<FieldOption> {
  const out: Partial<FieldOption> = {};
  if (typeof item.textValue === "string") out.textValue = item.textValue;
  if (isNode(item.description)) out.description = item.description;
  if (isNode(item.icon)) out.icon = item.icon;
  if (typeof item.disabled === "boolean" || typeof item.disabled === "string") {
    out.disabled = item.disabled;
  }
  if (typeof item.group === "string") out.group = item.group;
  else if (isOptionGroup(item.group)) out.group = item.group;
  return out;
}

/**
 * Traduz as `options` de um campo para `FieldOption[]`: o texto vira valor e
 * rótulo; o objeto da API se lê por `optionLabel` e `optionValue` (chave ou
 * função), e o objeto vai inteiro em `item`; sem eles, o objeto segue o
 * formato `FieldOption`, com `label` em nó, `textValue`, `description`,
 * `disabled` e `group`. O valor mantém o tipo original.
 *
 * Objeto sem rótulo nem valor legível avisa em desenvolvimento e cai no
 * texto do próprio valor. `owner` diz no aviso de qual campo é a opção, no
 * formato `<Componente> "<name>"`.
 */
export function normalizeOptions<T>(
  options: FieldOptions<T>,
  optionLabel?: Accessor<T, string>,
  optionValue?: Accessor<T, FieldOptionValue>,
  owner?: { component: string; name: string },
): FieldOption[] {
  const lead = owner ? `${owner.component} "${owner.name}": opção` : "Opção";
  return (options as readonly unknown[]).map((item): FieldOption => {
    if (typeof item === "string") return { value: item, label: item };
    const record = item as Record<string, unknown>;
    const value = optionValue === undefined ? record.value : read(item as T, optionValue);
    const label = optionLabel === undefined ? record.label : read(item as T, optionLabel);
    if (typeof value !== "string" && typeof value !== "number") {
      warnOnce(
        `${lead} sem valor: passe \`optionValue\` (chave ou função) para opções que não têm \`value\` em texto ou número.`,
      );
    }
    const own = optionLabel === undefined && optionValue === undefined;
    // No formato do kit, o rótulo pode ser nó; lido da API, é texto.
    const labelOk = own ? isNode(label) : typeof label === "string";
    if (!labelOk) {
      warnOnce(
        `${lead} sem rótulo: passe \`optionLabel\` (chave ou função) para opções que não têm \`label\` em texto.`,
      );
    }
    const safeValue = typeof value === "number" ? value : String(value);
    const base: FieldOption = {
      value: safeValue,
      label: labelOk ? (label as ReactNode) : String(safeValue),
    };
    // Com leitura própria, o objeto é da API: ele vai em `item`, e só o
    // formato do kit traz os extras.
    return own ? { ...base, ...extras(record) } : { ...base, item };
  });
}

/**
 * As opções de uma config de campo (`select`, `radio`, `autocomplete`), já
 * normalizadas. A config não tem tipo próprio de item (ver `OptionsConfig`);
 * a leitura é a mesma de `normalizeOptions`. `component` e `name` entram no
 * aviso de opção sem rótulo ou valor.
 */
export function configOptions(
  config: {
    options: FieldOptions<object>;
    optionLabel?: PropertyKey | ((item: never) => string);
    optionValue?: PropertyKey | ((item: never) => FieldOptionValue);
  },
  component: string,
  name: string,
): FieldOption[] {
  return normalizeOptions<object>(
    config.options,
    config.optionLabel as Accessor<object, string> | undefined,
    config.optionValue as Accessor<object, FieldOptionValue> | undefined,
    { component, name },
  );
}

/**
 * O texto de uma opção: o `label` em texto ou o `textValue`. Rótulo em nó
 * sem `textValue` avisa em dev (`where` diz o campo) e cai no texto do valor.
 * O select o usa no gatilho e na busca por letra; o autocomplete, no texto do
 * campo e no filtro.
 */
export function optionText(option: FieldOption, where: string): string {
  return textOf(option.label, option.textValue, where) ?? String(option.value);
}

/**
 * A linha de apoio da opção: o motivo do `disabled` (texto), que toma o lugar
 * da `description`, ou a própria `description`.
 */
export function optionSupport(option: FieldOption): ReactNode {
  return typeof option.disabled === "string" ? option.disabled : option.description;
}

/**
 * Props de nome da opção: com `textValue`, ele é o nome acessível
 * (`aria-label`), e o resto do nó (um selo) não entra; a linha de apoio
 * (descrição ou motivo) segue lida, pela descrição (`aria-describedby`).
 * Sem `textValue`, o nome é o texto que a opção desenha, e nada muda.
 */
export function optionNameProps(
  option: FieldOption,
  supportId: string | undefined,
): { "aria-label"?: string; "aria-describedby"?: string } {
  if (option.textValue === undefined) return {};
  return { "aria-label": option.textValue, "aria-describedby": supportId };
}

/**
 * Valor guardado e valor da opção são o mesmo? Compara pelo tipo original
 * (`Object.is`): o texto `"42"` não casa com o número `42`.
 */
export function sameOptionValue(a: unknown, b: unknown): boolean {
  return Object.is(a, b);
}

/** A opção de um valor, ou `undefined` se ele não está nas opções. */
export function findOption(
  options: readonly FieldOption[],
  value: unknown,
): FieldOption | undefined {
  return options.find((option) => sameOptionValue(option.value, value));
}

/**
 * Chave em texto de um valor, para o primitivo do Base UI (que guarda a
 * escolha como texto por dentro) e para o `key` do React. O tipo entra na
 * chave (`"n:42"` para o número, `"s:42"` para o texto), então as opções `42`
 * e `"42"` não colidem. O formulário nunca vê a chave: o campo volta ao
 * `value` original pela opção, e o envio nativo do `<form>` leva o valor.
 */
export function optionKey(value: FieldOptionValue): string {
  return `${typeof value === "number" ? "n" : "s"}:${value}`;
}

/** Avisa, em desenvolvimento, o valor guardado que não está nas opções. */
export function warnUnknownValue(component: string, name: string, value: unknown): void {
  warnOnce(`${component} "${name}": o valor ${JSON.stringify(value)} não está nas opções.`);
}
