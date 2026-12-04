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

/** Mapa por locale ou objeto parcial: nenhuma chave do mapa é chave de `KitMessages`. */
function isMessagesByLocale(
  messages: Partial<KitMessages> | KitMessagesByLocale,
): messages is KitMessagesByLocale {
  const keys = Object.keys(messages);
  return keys.length > 0 && keys.every((key) => !Object.hasOwn(defaultMessages, key));
}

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

/**
 * As mensagens em vigor do `KitProvider`. Sem `messages` e sem `locale` novo,
 * as de fora. Com `locale`, o catálogo embutido do locale (pt-BR, en-US);
 * `messages` entra por cima: o objeto parcial sobre o embutido do locale (se o
 * provider passa `locale`) ou sobre as de fora; o mapa por locale, a entrada
 * do locale (exata, senão da mesma língua) sobre o embutido. Locale sem
 * catálogo cai no pt-BR, com um aviso.
 */
export function resolveMessages(
  base: { messages: KitMessages; locale: string },
  locale: string | undefined,
  messages: Partial<KitMessages> | KitMessagesByLocale | undefined,
): KitMessages {
  if (messages && isMessagesByLocale(messages)) {
    const effective = locale ?? base.locale;
    const entry = resolveByLocale(messages, effective);
    const catalog = resolveByLocale(builtInMessages, effective);
    if (!entry && !catalog) return overlay(builtInFor(effective), undefined);
    return overlay(catalog ?? ptBRMessages, entry);
  }
  const patch = messages as Partial<KitMessages> | undefined;
  // Mesmo locale do de fora: as mensagens de fora (com as trocas dele) seguem.
  if (locale === undefined || locale === base.locale) return overlay(base.messages, patch);
  return overlay(builtInFor(locale), patch);
}
