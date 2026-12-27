import { useMemo } from "react";

import {
  compareText,
  formatBytes,
  formatCount,
  formatDate,
  formatNumber,
  formatPlural,
  formatRelative,
  type DateFormat,
  type NumberFormat,
  type PluralForms,
  type RelativeTimeOptions,
} from "./format";
import { useKit } from "./kit-provider";

/** As funções de `format.ts` ligadas ao `locale` e à `currency` do `KitProvider`. */
export interface KitFormat {
  locale: string;
  currency: string;
  /**
   * Número no formato pedido; `currency` usa a moeda do provider, ou a de
   * `options.currency` quando o valor tem moeda própria.
   * `fractionDigits` fixa as casas de `decimal` e `percent`.
   */
  formatNumber: (
    format: NumberFormat,
    value: unknown,
    options?: { fractionDigits?: number; currency?: string },
  ) => string | undefined;
  /** Data; sem `format`, dia e hora. */
  formatDate: (value: unknown, format?: DateFormat) => string | undefined;
  /** Quanto tempo faz ou falta ("há 5 minutos", "em 3 dias"). */
  formatRelative: (value: unknown, options?: RelativeTimeOptions) => string | undefined;
  formatCount: (value: number) => string;
  /** A forma de plural para a contagem, com `#` trocado pela contagem formatada. */
  formatPlural: (count: number, forms: PluralForms) => string;
  formatBytes: (bytes: number) => string;
  /** Comparador de texto do locale, pronto para o `sort`. */
  compareText: (a: string, b: string) => number;
}

/**
 * Formatadores no `locale` e na `currency` do `KitProvider` (pt-BR e BRL sem
 * ele). Trocar o locale do provider muda números, moeda, datas e a ordem de
 * texto de toda a árvore.
 *
 * @example
 * const { formatNumber, formatDate } = useFormat();
 * formatNumber("currency", 1234.5); // "R$ 1.234,50"
 * formatDate(order.createdAt, "date"); // "09/03/2026"
 */
export function useFormat(): KitFormat {
  const { locale, currency } = useKit();
  return useMemo(
    () => ({
      locale,
      currency,
      formatNumber: (format, value, options) =>
        formatNumber(format, value, { locale, currency, ...options }),
      formatDate: (value, format = "datetime") => formatDate(value, format, locale),
      formatRelative: (value, options) => formatRelative(value, locale, options),
      formatCount: (value) => formatCount(value, locale),
      formatPlural: (count, forms) => formatPlural(count, forms, locale),
      formatBytes: (bytes) => formatBytes(bytes, locale),
      compareText: (a, b) => compareText(a, b, locale),
    }),
    [locale, currency],
  );
}
