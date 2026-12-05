import { createContext, useContext } from "react";

import { defaultLocale, locales, type Locale } from "../lib/locale";
import { ptBR, type SiteMessages } from "./pt-BR";
import { testEn } from "./test-en";

export type { SiteMessages };

/** O dicionário da interface de cada idioma ativo. */
const dictionaries: Record<Locale, SiteMessages> = { "pt-BR": ptBR, en: testEn };

/**
 * O locale do kit para cada idioma do site: o `KitProvider` escolhe por ele o
 * catálogo de mensagens do kit e a formatação (o `en` do site usa o `en-US`).
 */
const kitLocales: Record<Locale, string> = { "pt-BR": "pt-BR", en: "en-US" };

function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly string[]).includes(value ?? "");
}

/**
 * O idioma da interface num endereço: o prefixo, quando é um idioma ativo;
 * senão o pt-BR. Numa página em fallback, a interface segue no idioma pedido
 * e só o conteúdo vem do pt-BR.
 */
export function uiLocaleOf(pathname: string): Locale {
  const first = pathname.split("/").find(Boolean);
  return isLocale(first) ? first : defaultLocale;
}

export function siteMessages(locale: Locale): SiteMessages {
  return dictionaries[locale];
}

export function kitLocaleOf(locale: Locale): string {
  return kitLocales[locale];
}

/** O título da aba: a página e o nome do site; sem página, só o nome. */
export function pageTitle(messages: SiteMessages, title?: string): string {
  return title ? `${title}${messages.titleSeparator}${messages.siteName}` : messages.siteName;
}

export interface SiteLocale {
  locale: Locale;
  messages: SiteMessages;
}

export const SiteLocaleContext = createContext<SiteLocale>({
  locale: defaultLocale,
  messages: ptBR,
});

/** O idioma da interface e o dicionário dele. */
export function useSiteLocale(): SiteLocale {
  return useContext(SiteLocaleContext);
}
