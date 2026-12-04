/**
 * Acha o valor de uma tabela indexada por locale: a chave exata ("es-MX"),
 * depois a mesma língua (a chave sem região, "es", antes de qualquer chave
 * "es-*"; sem ela, a primeira "es-*" da tabela). Sem língua que sirva,
 * `undefined`: quem chama decide o que fazer (avisar e usar um padrão).
 */
export function resolveByLocale<T>(
  table: Readonly<Record<string, T>>,
  locale: string,
): T | undefined {
  if (Object.hasOwn(table, locale)) return table[locale];
  const language = locale.split("-")[0] ?? locale;
  if (Object.hasOwn(table, language)) return table[language];
  const sameLanguage = Object.keys(table).find((key) => key.startsWith(`${language}-`));
  return sameLanguage === undefined ? undefined : table[sameLanguage];
}
