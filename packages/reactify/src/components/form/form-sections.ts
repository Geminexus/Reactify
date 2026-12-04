import type { ReactNode } from "react";
import type { ArrayPath, FieldArray, FieldValues } from "react-hook-form";

import type { ColSpan, FieldConfig } from "./field-types";
import type { Responsive } from "../../lib/breakpoints";

// Campo de item repetido: sem `show` (o item inteiro entra e sai pelos
// botões) e com `disabled` só booleano (a função dos valores do formulário não
// tem o formato do item).
type ItemFieldConfig<C> = C extends unknown
  ? Omit<C, "show" | "disabled"> & { disabled?: boolean }
  : never;

/** Seção repetível do array no caminho `K` de `V`. */
interface RepeatOf<V extends FieldValues, K extends ArrayPath<V>> {
  type: "repeat";
  /** O array no formulário; cada campo do item fica em `nome.índice.campo`. */
  name: K;
  /** Os campos de um item, com `name` relativo ao item (`campo`, não `itens.0.campo`). */
  fields: ItemFieldConfig<
    FieldConfig<FieldArray<V, K> extends FieldValues ? FieldArray<V, K> : never>
  >[];
  /** Mínimo de itens: no mínimo, o remover some. O limite em si é regra do schema. */
  min?: number;
  /** Máximo de itens: no máximo, o adicionar some. */
  max?: number;
  /**
   * Itens vazios na abertura, quando o valor inicial não traz o array. Padrão:
   * o `min` (ou nenhum).
   */
  initialCount?: number;
  /** Rótulo do botão de adicionar; padrão `messages.addItem` ("Adicionar"). */
  addLabel?: string;
  /** Título do item; padrão `messages.repeatItemTitle` ("Item 1"). Recebe o índice (de 0). */
  renderItemTitle?: (index: number) => ReactNode;
  /** Ações próprias do item, antes do remover. Recebe o índice (de 0). */
  renderItemActions?: (index: number) => ReactNode;
  /**
   * Função pura dos valores: `false` esconde a seção repetível inteira e tira
   * o array da validação e do envio, como o `show` de um campo.
   */
  show?: (values: V) => boolean;
}

/**
 * Seção repetível: um grupo de campos que se repete em itens com adicionar e
 * remover, sobre o `useFieldArray` do react-hook-form. Entra em `fields` de
 * uma seção, ao lado dos campos comuns.
 */
export type RepeatConfig<V extends FieldValues = FieldValues> = {
  [K in ArrayPath<V>]: RepeatOf<V, K>;
}[ArrayPath<V>];

/**
 * Conteúdo na grade, entre os campos: o total do pedido, um aviso, um
 * divisor. Recebe os valores atuais e redesenha quando eles mudam; não é
 * campo, então não entra nos valores nem na validação.
 */
export interface ContentEntry<V extends FieldValues = FieldValues> {
  type: "content";
  /** Chave da entrada na grade (o conteúdo não tem `name`). */
  id: string;
  /** Largura na grade de 12 colunas, como a do campo; padrão a linha inteira. */
  colSpan?: ColSpan | Responsive<ColSpan>;
  /** Função pura dos valores: `false` esconde o conteúdo. */
  show?: (values: V) => boolean;
  /** O conteúdo, a partir dos valores atuais do formulário. */
  render: (values: V) => ReactNode;
}

/**
 * O que uma seção desenha: um campo, uma seção repetível (`type: "repeat"`)
 * ou conteúdo (`type: "content"`).
 */
export type FormEntry<V extends FieldValues = FieldValues> =
  FieldConfig<V> | RepeatConfig<V> | ContentEntry<V>;

export interface FormSection<V extends FieldValues = FieldValues> {
  /** Obrigatório quando o `FormDialog` usa `steps` (as etapas citam as seções por id). */
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  /**
   * O título vira um botão que recolhe e abre a seção (começa aberta). Só
   * visual: os campos recolhidos seguem no formulário, com valor e validação.
   * Erro num campo da seção recolhida (envio, `validate()` ou `setErrors` do
   * `formRef`) a abre; no envio, o foco vai ao campo.
   */
  collapsible?: boolean;
  /**
   * Com `false`, a seção recolhível começa fechada; padrão `true`. Dar o
   * `defaultOpen` já faz a seção recolhível (dispensa o `collapsible`).
   */
  defaultOpen?: boolean;
  /**
   * Função pura dos valores: `false` esconde a seção (título, descrição e
   * tudo dentro) e tira os campos dela da validação e do envio, como o `show`
   * de cada campo. Seção cujas entradas estão todas escondidas também some.
   */
  show?: (values: V) => boolean;
  /** Classes da seção (somadas à parte `section` do `FormBuilder`). */
  className?: string;
  fields: FormEntry<V>[];
  /** Seções dentro desta, depois dos campos dela. */
  sections?: FormSection<V>[];
}

/** As entradas da seção e das seções dentro dela, na ordem da tela. */
export function sectionEntries(sections: readonly FormSection[]): FormEntry[] {
  return sections.flatMap((section) => [
    ...section.fields,
    ...sectionEntries(section.sections ?? []),
  ]);
}

/** Os campos comuns (fora de seção repetível), em todas as profundidades. */
export function sectionFields(sections: readonly FormSection[]): FieldConfig[] {
  return sectionEntries(sections).filter(
    (entry): entry is FieldConfig => entry.type !== "repeat" && entry.type !== "content",
  );
}

/** As seções repetíveis, em todas as profundidades. */
export function sectionRepeats(sections: readonly FormSection[]): RepeatConfig[] {
  return sectionEntries(sections).filter((entry): entry is RepeatConfig => entry.type === "repeat");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function valueAt(values: Record<string, unknown>, path: readonly string[]): unknown {
  const [head, ...rest] = path;
  const current = values[head];
  if (rest.length === 0) return current;
  return isRecord(current) ? valueAt(current, rest) : undefined;
}

// Cópia com o valor no caminho, sem mexer no objeto de quem chamou.
function withValueAt(
  values: Record<string, unknown>,
  path: readonly string[],
  value: unknown,
): Record<string, unknown> {
  const [head, ...rest] = path;
  if (rest.length === 0) return { ...values, [head]: value };
  const current = values[head];
  return { ...values, [head]: withValueAt(isRecord(current) ? current : {}, rest, value) };
}

/**
 * Valores iniciais com os itens vazios de cada seção repetível cujo array não
 * veio (`initialCount`, ou o `min`). Entra como valor inicial, então abrir o
 * formulário não conta como alteração.
 */
export function withRepeatDefaults(
  sections: readonly FormSection[],
  values: object | undefined,
): Record<string, unknown> {
  return sectionRepeats(sections).reduce<Record<string, unknown>>(
    (current, repeat) => {
      const path = repeat.name.split(".");
      if (valueAt(current, path) !== undefined) return current;
      const count = repeat.initialCount ?? repeat.min ?? 0;
      return withValueAt(
        current,
        path,
        Array.from({ length: count }, () => ({})),
      );
    },
    (values ?? {}) as Record<string, unknown>,
  );
}
