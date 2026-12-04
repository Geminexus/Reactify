import { warnOnce } from "./dev-warning";
import { resolveByLocale } from "./locale";
import {
  defaultMessages,
  ptBRMessages,
  type KitMessages,
  type KitMessagesByLocale,
} from "./messages";
import { enUSMessages } from "./messages/en-US";

/** Catálogos que o kit traz; o locale que não casa com nenhum cai no pt-BR. */
const builtInMessages: Readonly<Record<string, KitMessages>> = {
  "pt-BR": ptBRMessages,
  "en-US": enUSMessages,
};

/** Chave com cara de locale: a língua em 2 ou 3 letras, com ou sem região ("es", "es-ES"). */
const LOCALE_KEY = /^[a-z]{2,3}(-|$)/;

/**
 * Mapa por locale ou objeto parcial: nenhuma chave do mapa é chave de
 * `KitMessages`. A forma ambígua avisa em desenvolvimento: um "mapa" sem
 * nenhuma chave de locale (erro de digitação numa mensagem) ou um objeto
 * parcial com chaves de locale no meio (que seriam ignoradas).
 */
function isMessagesByLocale(
  messages: Partial<KitMessages> | KitMessagesByLocale,
): messages is KitMessagesByLocale {
  const keys = Object.keys(messages);
  const unknown = keys.filter((key) => !Object.hasOwn(defaultMessages, key));
  const byLocale = keys.length > 0 && unknown.length === keys.length;
  if (byLocale && !keys.some((key) => LOCALE_KEY.test(key))) {
    warnOnce(
      `KitProvider.messages: nenhuma chave (${quoted(keys)}) é mensagem do kit nem locale. Use as chaves de \`KitMessages\` num objeto parcial ({ retry: "…" }) ou locales num mapa ({ "es-ES": { retry: "…" } }).`,
    );
  }
  const localeKeys = unknown.filter((key) => LOCALE_KEY.test(key));
  if (!byLocale && localeKeys.length > 0) {
    warnOnce(
      `KitProvider.messages: ${quoted(localeKeys)} parece locale, mas o objeto tem mensagens do kit e vale como troca parcial: o locale é ignorado. Passe só mensagens ou só locales ({ "es-ES": { … } }).`,
    );
  }
  return byLocale;
}

const quoted = (keys: string[]) => keys.map((key) => `"${key}"`).join(", ");

function builtInFor(locale: string): KitMessages {
  const found = resolveByLocale(builtInMessages, locale);
  if (found) return found;
  warnOnce(
    `KitProvider: o locale "${locale}" não tem catálogo de mensagens; usando pt-BR. Passe \`messages\` com as traduções (por locale ou completas).`,
  );
  return ptBRMessages;
}

// Chave passada como `undefined` não apaga o texto de baixo.
function overlay(base: KitMessages, patch: Partial<KitMessages> | undefined): KitMessages {
  const merged: KitMessages = { ...base };
  if (!patch) return merged;
  for (const key of Object.keys(base) as Array<keyof KitMessages>) {
    const value = patch[key];
    if (value !== undefined) Object.assign(merged, { [key]: value });
  }
  return merged;
}

/** O catálogo do locale: a entrada do mapa (exata ou da língua) sobre o embutido. */
function fromCatalogs(locale: string, byLocale: KitMessagesByLocale): KitMessages {
  const entry = resolveByLocale(byLocale, locale);
  const catalog = resolveByLocale(builtInMessages, locale);
  if (!entry && !catalog) return overlay(builtInFor(locale), undefined);
  return overlay(catalog ?? ptBRMessages, entry);
}

/** O resultado: as mensagens em vigor e o mapa por locale que o aninhado herda. */
export interface ResolvedMessages {
  messages: KitMessages;
  byLocale: KitMessagesByLocale | undefined;
}

/**
 * As mensagens em vigor do `KitProvider`. Sem `messages` e sem `locale` novo,
 * as de fora. Com `locale`, o catálogo embutido do locale (pt-BR, en-US);
 * `messages` entra por cima: o objeto parcial sobre o embutido do locale (se o
 * provider passa `locale`) ou sobre as de fora; o mapa por locale, a entrada
 * do locale (exata, senão da mesma língua) sobre o embutido. Locale sem
 * catálogo cai no pt-BR, com um aviso. O mapa vale também para os providers
 * aninhados que mudam o `locale` sem mapa próprio (`byLocale` no contexto).
 */
export function resolveMessages(
  base: { messages: KitMessages; locale: string; messagesByLocale?: KitMessagesByLocale },
  locale: string | undefined,
  messages: Partial<KitMessages> | KitMessagesByLocale | undefined,
): ResolvedMessages {
  if (messages && isMessagesByLocale(messages)) {
    return { messages: fromCatalogs(locale ?? base.locale, messages), byLocale: messages };
  }
  const byLocale = base.messagesByLocale;
  const patch = messages as Partial<KitMessages> | undefined;
  // Mesmo locale do de fora: as mensagens de fora (com as trocas dele) seguem.
  if (locale === undefined || locale === base.locale) {
    return { messages: overlay(base.messages, patch), byLocale };
  }
  const catalog = byLocale ? fromCatalogs(locale, byLocale) : builtInFor(locale);
  return { messages: overlay(catalog, patch), byLocale };
}
