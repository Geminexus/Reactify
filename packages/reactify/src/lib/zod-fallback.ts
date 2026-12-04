import type { $ZodErrorMap } from "zod/v4/core";

/** Línguas dos mapas do Zod que os catálogos embutidos usam. */
export type ZodFallbackLanguage = "pt" | "en";

const fallbacks: Partial<Record<ZodFallbackLanguage, $ZodErrorMap>> = {};

/**
 * Registra os mapas do Zod por língua. Quem registra é o `error-map.ts`, que
 * só entra no bundle de quem valida: assim os catálogos de mensagens (e o
 * `KitProvider`) não puxam os locales do Zod para toda página.
 */
export function registerZodFallbacks(maps: Record<ZodFallbackLanguage, $ZodErrorMap>): void {
  Object.assign(fallbacks, maps);
}

/**
 * O `zodFallback` dos catálogos embutidos: delega ao mapa do Zod da língua,
 * registrado quando o `createKitErrorMap` é carregado. Sem registro, devolve
 * `undefined` e o Zod usa a mensagem padrão dele.
 */
export function builtInZodFallback(language: ZodFallbackLanguage): $ZodErrorMap {
  return (issue) => fallbacks[language]?.(issue);
}
