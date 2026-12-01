import type { FieldError } from "react-hook-form";
import { z } from "zod";

import type { KitMessages } from "../../lib/messages";

const ptLocale = z.locales.pt().localeError;

function formatNumber(value: number | bigint, locale: string) {
  return value.toLocaleString(locale);
}

function isEmpty(input: unknown) {
  return input === undefined || input === null || input === "";
}

/**
 * Mensagens de validação para quem preenche (não para quem programa), vindas
 * das mensagens do kit. Mensagem escrita no próprio schema tem precedência; os
 * casos que não estão aqui caem no locale `pt` do Zod.
 */
export function createFormErrorMap(messages: KitMessages, locale: string): z.core.$ZodErrorMap {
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
    return ptLocale(issue);
  };
}

/**
 * Os erros do campo, do primeiro ao último, sem repetir texto. Com
 * `criteriaMode: "all"`, o react-hook-form guarda cada erro do schema em
 * `types` (um texto ou uma lista por código); `message` é o primeiro.
 */
export function fieldErrorMessages(error: FieldError | undefined): string[] | undefined {
  if (!error) return undefined;
  const all = [
    error.message,
    ...Object.values(error.types ?? {}).flatMap((value) =>
      Array.isArray(value) ? value : [value],
    ),
  ].filter((message): message is string => typeof message === "string" && message !== "");
  const unique = [...new Set(all)];
  return unique.length > 0 ? unique : undefined;
}
