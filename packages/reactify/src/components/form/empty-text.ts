import type { FieldType } from "./field-types";
import {
  buildRepeatItem,
  sectionFields,
  sectionRepeats,
  type FormSection,
  type RepeatConfig,
} from "./form-sections";

/**
 * Os tipos cujo vazio é `""`: o renderizador emite a string vazia (o campo
 * convencional controlado precisa dela), e o `FormBuilder` a guarda como
 * `undefined`, o vazio que o `.optional()` do schema aceita.
 */
export const textFieldTypes: ReadonlySet<FieldType> = new Set<FieldType>([
  "text",
  "textarea",
  "secret",
  "otp",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Cópia com `""` trocado por `undefined` na folha do caminho; o resto fica igual.
function clearAt(value: unknown, path: readonly string[]): unknown {
  const [head, ...rest] = path;
  if (Array.isArray(value)) {
    const index = Number(head);
    if (!Number.isInteger(index) || index >= value.length) return value;
    const next = clearAt(value[index], rest);
    if (next === value[index]) return value;
    const copy = [...value];
    copy[index] = next;
    return copy;
  }
  if (!isRecord(value) || !Object.hasOwn(value, head)) return value;
  if (rest.length === 0) return value[head] === "" ? { ...value, [head]: undefined } : value;
  const next = clearAt(value[head], rest);
  return next === value[head] ? value : { ...value, [head]: next };
}

/**
 * Os valores com `""` trocado por `undefined` nas folhas de texto (`text`,
 * `textarea`, `secret` e `otp`), inclusive nos itens das seções repetíveis
 * (`contatos.0.email`). Número, escolha e texto preenchido (até `"0"`) ficam
 * como estão; o objeto de quem chamou não muda.
 */
export function emptyTextAsUndefined(
  sections: readonly FormSection[],
  values: object | undefined,
): Record<string, unknown> {
  let current: unknown = values ?? {};
  for (const field of sectionFields(sections)) {
    if (textFieldTypes.has(field.type)) current = clearAt(current, field.name.split("."));
  }
  for (const repeat of sectionRepeats(sections)) {
    const path = repeat.name.split(".");
    const items = path.reduce<unknown>(
      (inner, key) => (isRecord(inner) ? inner[key] : undefined),
      current,
    );
    if (!Array.isArray(items)) continue;
    // O tipo dos campos do item depende do schema; aqui só contam nome e tipo.
    for (const field of repeat.fields as readonly { name: string; type: FieldType }[]) {
      if (!textFieldTypes.has(field.type)) continue;
      for (let index = 0; index < items.length; index++) {
        current = clearAt(current, [...path, String(index), ...field.name.split(".")]);
      }
    }
  }
  return current as Record<string, unknown>;
}

/**
 * Um item novo da seção repetível (`buildRepeatItem`) com o vazio de texto
 * como `undefined`, pronto para entrar nos valores (adicionar, duplicar).
 */
export function newRepeatItem(repeat: RepeatConfig): Record<string, unknown> {
  let item: unknown = buildRepeatItem(repeat);
  for (const field of repeat.fields as readonly { name: string; type: FieldType }[]) {
    if (textFieldTypes.has(field.type)) item = clearAt(item, field.name.split("."));
  }
  return item as Record<string, unknown>;
}
