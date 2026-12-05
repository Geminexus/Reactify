import { entries } from "virtual:docs-content";

import type { ContentEntry } from "../lib/nav";

/** As páginas de todos os idiomas, do índice gerado no build. */
export const contentEntries: ContentEntry[] = entries;

/** As páginas existentes, no formato que o `resolvePath` lê (`<idioma>:<slug>`). */
export const availablePages: ReadonlySet<string> = new Set(
  entries.map((entry) => `${entry.locale}:${entry.slug}`),
);

/** A página de um idioma pelo slug. */
export function findEntry(locale: string, slug: string): ContentEntry | undefined {
  return entries.find((entry) => entry.locale === locale && entry.slug === slug);
}
