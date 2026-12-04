import { z } from "zod";

import { applyMask, type MaskPreset, unmask } from "./masks";

export interface RuleOptions {
  /** Mensagem própria da falha de formato. Sem ela, vem do mapa de erros do kit. */
  message?: string;
  /**
   * Campo obrigatório (`min(1)`). Padrão `true`. `required: false` aceita `""`,
   * não `undefined`: no FormBuilder, um campo de texto nunca tocado chega
   * `undefined` sem `defaultValues`. Para campo opcional, passe `defaultValues`
   * com `""` ou componha `.optional()`.
   */
  required?: boolean;
}

/** Dígito verificador do módulo 11: resto < 2 dá 0, senão 11 − resto. */
function checkDigit(values: number[], weights: number[]): number {
  const sum = values.reduce((acc, value, index) => acc + value * (weights[index] ?? 0), 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

const allEqual = (raw: string) => new Set(raw).size === 1;

function isValidCpf(raw: string): boolean {
  if (!/^\d{11}$/.test(raw) || allEqual(raw)) return false;
  const digits = [...raw].map(Number);
  const first = checkDigit(digits.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(digits.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return digits[9] === first && digits[10] === second;
}

function isValidCnpj(raw: string): boolean {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(raw) || allEqual(raw)) return false;
  // Valor de cada caractere = código ASCII − 48 (letras valem 17 a 42).
  const values = [...raw].map((char) => char.charCodeAt(0) - 48);
  const first = checkDigit(values.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(values.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return values[12] === first && values[13] === second;
}

const isValidPhone = (raw: string) => /^[1-9][1-9](?:[2-5]\d{7}|9\d{8})$/.test(raw);

const isValidCep = (raw: string) => /^\d{8}$/.test(raw) && raw !== "00000000";

const validators = {
  cpf: isValidCpf,
  cnpj: isValidCnpj,
  phone: isValidPhone,
  cep: isValidCep,
} satisfies Record<MaskPreset, (raw: string) => boolean>;

function buildRule(preset: MaskPreset, options?: RuleOptions): z.ZodString {
  const base = options?.required === false ? z.string() : z.string().min(1);
  return base.refine(
    (value) => {
      // O vazio é assunto do `min`; sem `required`, vazio é válido.
      if (value === "") return true;
      const raw = unmask(value, preset);
      if (value !== raw && value !== applyMask(raw, preset)) return false;
      return validators[preset](raw);
    },
    { params: { kitRule: preset }, error: options?.message },
  );
}

/**
 * Regras Zod para os documentos e contatos brasileiros dos presets de máscara.
 *
 * Cada regra aceita o valor cru (`"52998224725"`) ou a forma mascarada completa
 * (`"529.982.247-25"`); qualquer outra variação falha. O vazio falha no `min(1)`
 * quando o campo é obrigatório (padrão) e é válido com `required: false`.
 * `required: false` aceita `""`, não `undefined`: no FormBuilder, passe
 * `defaultValues` com `""` ou use `rules.phone({ required: false }).optional()`.
 *
 * A falha de formato é uma issue `custom` com `params: { kitRule: preset }`. A
 * mensagem vem do mapa de erros do kit (traduzida), a menos que `message` seja
 * passada. Fora do `FormBuilder`, passe `createKitErrorMap(messages, locale)`
 * em `safeParse(valor, { error })`; sem o mapa, a mensagem é a genérica do Zod.
 *
 * @example
 * const schema = z.object({
 *   document: rules.cpf(),
 *   supplierTaxId: rules.cnpj({ message: "CNPJ do fornecedor inválido." }),
 *   deliveryZip: rules.cep({ required: false }).optional(),
 * });
 * // No FormBuilder: <FormBuilder schema={schema} ... />
 */
export const rules = {
  cpf: (options?: RuleOptions) => buildRule("cpf", options),
  cnpj: (options?: RuleOptions) => buildRule("cnpj", options),
  phone: (options?: RuleOptions) => buildRule("phone", options),
  cep: (options?: RuleOptions) => buildRule("cep", options),
} satisfies Record<MaskPreset, (options?: RuleOptions) => z.ZodString>;
