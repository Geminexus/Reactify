import type { FieldValues } from "react-hook-form";

import type { FieldConfig } from "./field-types";
import {
  sectionEntries,
  type FormEntry,
  type FormSection,
  type RepeatConfig,
} from "./form-sections";
import { warnOnce } from "../../lib/dev-warning";

/** Entrada com valor no formulário: campo ou seção repetível (não o conteúdo). */
export type NamedEntry = FieldConfig | RepeatConfig;

/** As entradas com valor (campos e repetíveis), sem o conteúdo, em todas as profundidades. */
export function sectionNamedEntries(sections: readonly FormSection[]): NamedEntry[] {
  return sectionEntries(sections).filter((entry): entry is NamedEntry => entry.type !== "content");
}

/** A entrada (campo, repetível ou conteúdo) aparece para os valores atuais. */
export function isEntryVisible(entry: FormEntry, values: FieldValues) {
  return entry.show ? entry.show(values) : true;
}

/** A seção aparece: o `show` dela deixa e alguma entrada (ou seção de dentro) aparece. */
export function isSectionVisible(section: FormSection, values: FieldValues): boolean {
  if (section.show && !section.show(values)) return false;
  return (
    section.fields.some((entry) => isEntryVisible(entry, values)) ||
    (section.sections ?? []).some((child) => isSectionVisible(child, values))
  );
}

/**
 * O índice da primeira seção que aparece para os valores atuais (-1 se
 * nenhuma): ela fica sem o fio que separa uma seção da anterior.
 */
export function firstVisibleSection(sections: readonly FormSection[], values: FieldValues) {
  return sections.findIndex((section) => isSectionVisible(section, values));
}

/**
 * Os caminhos escondidos para os valores atuais: o campo e a repetível com
 * `show` falso, e tudo o que está numa seção com `show` falso. Saem da
 * validação e do envio.
 */
export function hiddenPaths(sections: readonly FormSection[], values: FieldValues): string[] {
  return sections.flatMap((section) => {
    if (section.show && !section.show(values)) {
      return sectionNamedEntries([section]).map((entry) => entry.name);
    }
    const own = section.fields
      .filter((entry): entry is NamedEntry => entry.type !== "content")
      .filter((entry) => !isEntryVisible(entry, values))
      .map((entry) => entry.name);
    return [...own, ...hiddenPaths(section.sections ?? [], values)];
  });
}

/**
 * Os caminhos que algum `show` pode esconder: o do campo, o da repetível e
 * os de tudo numa seção com `show`.
 */
export function conditionalPaths(sections: readonly FormSection[]): string[] {
  return sections.flatMap((section) => {
    if (section.show) return sectionNamedEntries([section]).map((entry) => entry.name);
    const own = section.fields
      .filter((entry): entry is NamedEntry => entry.type !== "content" && entry.show !== undefined)
      .map((entry) => entry.name);
    return [...own, ...conditionalPaths(section.sections ?? [])];
  });
}

/** O caminho está escondido: é um dos `hidden` ou fica dentro de um deles. */
export function isHiddenPath(hidden: readonly string[], name: string) {
  return hidden.some((path) => name === path || name.startsWith(`${path}.`));
}

/** Alguma seção ou entrada depende dos valores (`show` ou conteúdo). */
export function dependsOnValues(sections: readonly FormSection[]): boolean {
  return sections.some(
    (section) =>
      section.show !== undefined ||
      section.fields.some((entry) => entry.type === "content" || entry.show !== undefined) ||
      dependsOnValues(section.sections ?? []),
  );
}

/**
 * As seções a partir das props: `sections` vale; sem ela, `fields` vira uma
 * seção sem título. Com as duas, avisa em dev e vale `sections`. Quem chama
 * memoriza o resultado: a mesma lista vai ao controller, à grade e aos
 * valores iniciais.
 */
export function resolveSections<V extends FieldValues>(
  component: "FormBuilder" | "FormDialog" | "FormSections",
  sections: FormSection<V>[] | undefined,
  fields: FormEntry<V>[] | undefined,
): FormSection<V>[] {
  if (sections && fields) {
    warnOnce(
      `${component}: \`sections\` e \`fields\` juntos; vale \`sections\` e \`fields\` é ignorado. Ponha os campos numa seção.`,
    );
  }
  if (sections) return sections;
  if (fields) return [{ fields }];
  warnOnce(`${component}: sem \`sections\` nem \`fields\`, o formulário não tem campos.`);
  return [];
}

/**
 * O `required` da config para os valores atuais: `false`, `true` ou a
 * mensagem do erro. O obrigatório fixo do schema não passa por aqui.
 */
export function fieldRequired(
  field: Pick<FieldConfig, "required">,
  values: FieldValues,
): boolean | string {
  const required = typeof field.required === "function" ? field.required(values) : field.required;
  return required === "" ? false : (required ?? false);
}

/** O valor conta como vazio para o `required` da config: sem valor, texto vazio ou lista vazia. */
function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  return Array.isArray(value) && value.length === 0;
}

/**
 * Os campos com `required` na config que estão vazios para os valores
 * atuais, fora os escondidos (`hidden`) e os de seção repetível: o nome e a
 * mensagem dada (`undefined` pede a do kit).
 */
export function requiredFailures(
  fields: readonly FieldConfig[],
  values: FieldValues,
  hidden: readonly string[],
  read: (values: FieldValues, name: string) => unknown,
): { name: string; message: string | undefined }[] {
  return fields.flatMap((field) => {
    if (field.required === undefined || isHiddenPath(hidden, field.name)) return [];
    const required = fieldRequired(field, values);
    if (required === false || !isEmptyValue(read(values, field.name))) return [];
    return [{ name: field.name, message: typeof required === "string" ? required : undefined }];
  });
}
