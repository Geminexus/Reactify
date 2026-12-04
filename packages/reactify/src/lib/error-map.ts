import { z } from "zod";

import { maskPresets, type MaskPreset } from "./masks";
import type { KitMessages } from "./messages";

const ptLocale = z.locales.pt().localeError;

const kitRuleMessages = {
  cpf: "invalidCpf",
  cnpj: "invalidCnpj",
  phone: "invalidPhone",
  cep: "invalidCep",
} as const satisfies Record<MaskPreset, keyof KitMessages>;

function formatNumber(value: number | bigint, locale: string) {
  return value.toLocaleString(locale);
}

function isEmpty(input: unknown) {
  return input === undefined || input === null || input === "";
}

function isMaskPreset(value: unknown): value is MaskPreset {
  return typeof value === "string" && (maskPresets as readonly string[]).includes(value);
}

/**
 * Mapa de erros do Zod com as mensagens do kit: texto para quem preenche (não
 * para quem programa). Mensagem escrita no próprio schema tem precedência. As
 * regras do kit (`rules.cpf()` etc.) e o `z.email()` usam as chaves
 * `invalidCpf`, `invalidCnpj`, `invalidPhone`, `invalidCep` e `invalidEmail`.
 *
 * O que não está aqui (`kitRule` desconhecida e issues não traduzidas) cai no
 * locale `pt` do Zod, mesmo com mensagens em outro idioma: o parâmetro `locale`
 * só formata números e não troca o locale do Zod no fallback.
 *
 * Fora do formulário:
 * ```ts
 * schema.safeParse(value, { error: createKitErrorMap(messages, locale) });
 * ```
 * Em componente:
 * ```ts
 * const { messages, locale } = useKit();
 * const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
 * ```
 */
export function createKitErrorMap(messages: KitMessages, locale: string): z.core.$ZodErrorMap {
  return (issue) => {
    if (issue.code === "invalid_type" && isEmpty(issue.input)) {
      return issue.expected === "array" ? messages.chooseAtLeastOne : messages.required;
    }
    // `Date` inválido: o texto do campo de data que não virou data.
    if (issue.code === "invalid_type" && issue.input instanceof Date) return messages.invalidDate;
    if (issue.code === "invalid_value") {
      // `z.literal(true)`: o aceite que precisa estar marcado.
      if (issue.values.length === 1 && issue.values[0] === true) return messages.mustCheck;
      return messages.chooseOneOption;
    }
    if (issue.code === "too_small") {
      const min = formatNumber(issue.minimum, locale);
      if (issue.origin === "string") {
        return Number(issue.minimum) <= 1 ? messages.required : messages.minLength(min);
      }
      if (issue.origin === "array") {
        return Number(issue.minimum) <= 1 ? messages.chooseAtLeastOne : messages.minItems(min);
      }
      if (issue.origin === "number") {
        return issue.inclusive ? messages.minValue(min) : messages.greaterThan(min);
      }
    }
    if (issue.code === "too_big") {
      const max = formatNumber(issue.maximum, locale);
      if (issue.origin === "string") return messages.maxLength(max);
      if (issue.origin === "array") return messages.maxItems(max);
      if (issue.origin === "number") {
        return issue.inclusive ? messages.maxValue(max) : messages.lessThan(max);
      }
    }
    if (issue.code === "custom") {
      const kitRule = issue.params?.kitRule;
      if (isMaskPreset(kitRule)) return messages[kitRuleMessages[kitRule]];
    }
    if (issue.code === "invalid_format" && issue.format === "email") return messages.invalidEmail;
    return ptLocale(issue);
  };
}
