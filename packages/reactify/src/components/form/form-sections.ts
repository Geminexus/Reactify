import type { ReactNode } from "react";
import type { ArrayPath, FieldArray, FieldValues } from "react-hook-form";

import type { ColSpan, FieldConfig } from "./field-types";
import { buildRepeatItem, valueAt, withItemKeys, withValueAt } from "./repeat-values";
import type { Responsive } from "../../lib/breakpoints";

// Campo de item repetido: sem `show` (o item inteiro entra e sai pelos
// botões) e com `disabled` só booleano (a função dos valores do formulário não
// tem o formato do item). O `required` também fica fixo: liga só a marca, e
// a validação do item é a do schema.
type ItemFieldConfig<C> = C extends unknown
  ? Omit<C, "show" | "disabled" | "required"> & { disabled?: boolean; required?: boolean | string }
  : never;

/** O item e a posição dele (de 0), o que o título e as ações do item recebem. */
export interface RepeatItemContext<T> {
  /** Posição do item na lista, de 0. */
  index: number;
  /** Os valores atuais do item (acompanham a digitação). */
  item: T;
}

/** O contexto do item mais o que as ações dele podem fazer na lista. */
export interface RepeatItemActions<T> extends RepeatItemContext<T> {
  /**
   * Copia o item logo depois dele e leva o foco ao primeiro campo da cópia.
   * Sem efeito no `max`, só leitura ou desabilitado. Campo `file`: a cópia leva
   * só os `ExistingFile` (já enviados); os `File` escolhidos agora ficam de
   * fora, porque o envio deles é por caminho e não acompanha a cópia.
   */
  duplicate(): void;
  /** Leva o item à posição `to` (de 0); o foco acompanha o item. */
  move(to: number): void;
  /** Tira o item (sem efeito no `min`). */
  remove(): void;
}

// O item do array no caminho `K` de `V`.
type Item<V extends FieldValues, K extends ArrayPath<V>> = FieldArray<V, K>;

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
   * Itens na abertura, quando o valor inicial não traz o array. Padrão: o
   * `min` (ou nenhum). Cada um nasce como o `newItem`.
   */
  initialCount?: number;
  /**
   * Os valores do item novo (adicionar, `initialCount` e `min`): um objeto
   * (cada item recebe uma cópia) ou uma função, chamada a cada item. O que
   * falta começa vazio.
   */
  newItem?: Partial<Item<V, K>> | (() => Partial<Item<V, K>>);
  /** Rótulo do botão de adicionar; padrão `messages.addItem` ("Adicionar"). */
  addLabel?: string;
  /**
   * Título do item; padrão `messages.repeatItemTitle` ("Item 1"). Texto também
   * nomeia os botões de remover e mover do item.
   */
  renderItemTitle?: (ctx: RepeatItemContext<Item<V, K>>) => ReactNode;
  /** Ações próprias do item, antes do remover: duplicar, mover, o que o item pedir. */
  renderItemActions?: (ctx: RepeatItemActions<Item<V, K>>) => ReactNode;
  /** Botões de subir e descer em cada item (o primeiro não sobe, o último não desce). */
  sortable?: boolean;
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

/**
 * Valores iniciais com os itens de cada seção repetível: o array que não veio
 * ganha `initialCount` itens (ou o `min`), cada um como o `newItem`, e todo
 * item, dado ou criado, leva a chave de cada campo. Entra como valor inicial,
 * então abrir o formulário não conta como alteração.
 */
export function withRepeatDefaults(
  sections: readonly FormSection[],
  values: object | undefined,
): Record<string, unknown> {
  return sectionRepeats(sections).reduce<Record<string, unknown>>(
    (current, repeat) => {
      const path = repeat.name.split(".");
      const given = valueAt(current, path);
      if (given === undefined) {
        const count = repeat.initialCount ?? repeat.min ?? 0;
        return withValueAt(
          current,
          path,
          Array.from({ length: count }, () => buildRepeatItem(repeat)),
        );
      }
      if (!Array.isArray(given)) return current;
      return withValueAt(
        current,
        path,
        given.map((item: unknown) => withItemKeys(repeat, item)),
      );
    },
    (values ?? {}) as Record<string, unknown>,
  );
}
