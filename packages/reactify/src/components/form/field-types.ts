import type { ReactNode, Ref } from "react";
import type { FieldValues, Path } from "react-hook-form";

import type { KitDensity, KitRounded } from "../../foundations/vocabulary";

/** Largura do campo na grade de 12 colunas (a partir de `md`; no celular ocupa a linha). */
export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** Opção de select, radio, multiselect e autocomplete. O `value` é o que vai no formulário. */
export interface FieldOption {
  value: string;
  label: string;
  description?: string;
}

interface FieldBase<V extends FieldValues> {
  name: Path<V>;
  label: string;
  /** Frase de apoio sob o campo. */
  help?: string;
  placeholder?: string;
  colSpan?: ColSpan;
  /**
   * Função pura dos valores: `false` esconde o campo e o tira da validação.
   * Não é linguagem de regras: nada de efeito entre campos.
   */
  show?: (values: V) => boolean;
}

/**
 * Estilo da moldura: `outlined` (padrão) tem o fio de campo em volta;
 * `filled` tem fundo tingido e o fio só embaixo.
 */
export const fieldVariants = ["outlined", "filled"] as const;

export type FieldVariant = (typeof fieldVariants)[number];

/**
 * Aparência da moldura dos campos de texto (vocabulário do kit). Os campos de
 * marcar (checkbox, switch, radio) e o slider não têm moldura e não a aceitam.
 */
export interface FieldBoxStyle {
  variant?: FieldVariant;
  /** Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. */
  density?: KitDensity;
  /** Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. */
  rounded?: KitRounded;
  /** Ícone antes do controle, dentro da moldura. Decorativo. */
  prependIcon?: ReactNode;
  /** Ícone depois do controle, dentro da moldura. Decorativo. */
  appendIcon?: ReactNode;
}

interface RangeConfig {
  min?: number;
  max?: number;
  step?: number;
}

export type FieldConfig<V extends FieldValues = FieldValues> =
  | (FieldBase<V> & FieldBoxStyle & { type: "text" })
  | (FieldBase<V> & FieldBoxStyle & { type: "textarea"; rows?: number })
  | (FieldBase<V> & FieldBoxStyle & RangeConfig & { type: "number" })
  | (FieldBase<V> & FieldBoxStyle & { type: "select"; options: readonly FieldOption[] })
  | (FieldBase<V> &
      FieldBoxStyle & {
        type: "autocomplete";
        /** Busca as opções para o texto digitado (o texto vazio traz as primeiras). */
        loadOptions: (query: string) => Promise<FieldOption[]>;
        /** Rótulo de um valor que a busca não trouxe (valor inicial na edição). */
        loadOption?: (value: string) => Promise<FieldOption | null>;
      })
  | (FieldBase<V> & FieldBoxStyle & { type: "multiselect"; options: readonly FieldOption[] })
  | (FieldBase<V> & { type: "checkbox" })
  | (FieldBase<V> & { type: "switch" })
  | (FieldBase<V> & { type: "radio"; options: readonly FieldOption[] })
  | (FieldBase<V> & RangeConfig & { type: "slider" })
  | (FieldBase<V> & FieldBoxStyle & { type: "date" })
  | (FieldBase<V> &
      FieldBoxStyle & {
        type: "secret";
        /**
         * Já existe um valor guardado no servidor. O campo mostra "Definido" e
         * um botão para substituir; o valor em si nunca chega à tela.
         */
        configured?: boolean;
      });

export type FieldType = FieldConfig["type"];

export interface FormSection<V extends FieldValues = FieldValues> {
  /** Obrigatório quando o `FormDialog` usa `steps` (as etapas citam as seções por id). */
  id?: string;
  title?: string;
  description?: string;
  fields: FieldConfig<V>[];
}

/** O que o `FormBuilder` entrega a cada renderizador de campo. */
export interface FieldRendererProps<C extends FieldConfig = FieldConfig> {
  config: C;
  /** `id` do controle; o rótulo, a ajuda e o erro se ligam a ele. */
  id: string;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLElement>;
  error?: string;
}

export type FieldRenderer<C extends FieldConfig = FieldConfig> = (
  props: FieldRendererProps<C>,
) => ReactNode;
