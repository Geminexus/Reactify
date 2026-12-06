import type { KitResolvedTheme } from "@geminexus/reactify/lib/theme";

import { locales, type Locale } from "../lib/locale";

/** Os valores dos controles do Uso: a opção escolhida ou a chave ligada. */
export type UsageValues = Record<string, string | boolean>;

/** Mensagem que o iframe do Uso (`/_uso/<slug>`) manda ao site quando está pronto para os valores. */
export interface UsageReadyMessage {
  type: "reactify-usage-ready";
  slug: string;
}

/** Mensagem que o site manda ao iframe do Uso com os valores dos controles. */
export interface UsageValuesMessage {
  type: "reactify-usage-values";
  slug: string;
  values: UsageValues;
}

// As rotas de iframe: o exemplo sozinho e o Uso de casca.
const framePrefixes = ["/_exemplo/", "/_uso/"];

/**
 * O tema e o idioma de uma rota de iframe (`/_exemplo/<id>` e `/_uso/<slug>`,
 * com `?tema=dark&lang=en`): os da página que a abriu, não o tema gravado do
 * site nem o idioma do endereço (a rota não tem prefixo de idioma). Valor fora
 * das opções fica `undefined`; noutra rota, nada.
 *
 * @example
 * frameQuery("/_uso/drawer/", "?tema=dark&lang=en"); // { theme: "dark", locale: "en" }
 */
export function frameQuery(
  pathname: string,
  search: string,
): { theme?: KitResolvedTheme; locale?: Locale } {
  if (!framePrefixes.some((prefix) => pathname.startsWith(prefix))) return {};
  const query = new URLSearchParams(search);
  const theme = query.get("tema");
  const lang = query.get("lang") ?? "";
  return {
    theme: theme === "light" || theme === "dark" ? theme : undefined,
    locale: (locales as readonly string[]).includes(lang) ? (lang as Locale) : undefined,
  };
}

/**
 * Os valores de uma `UsageValuesMessage` para o Uso de `slug`, ou
 * `undefined` quando a mensagem é outra, de outra página ou traz valor que
 * não é de controle (texto ou booleano).
 */
export function usageValuesOf(data: unknown, slug: string): UsageValues | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  const message = data as Partial<UsageValuesMessage>;
  if (message.type !== "reactify-usage-values" || message.slug !== slug) return undefined;
  const values = message.values;
  if (typeof values !== "object" || values === null) return undefined;
  const valid = Object.values(values).every(
    (value) => typeof value === "string" || typeof value === "boolean",
  );
  return valid ? values : undefined;
}

// Antes da pintura: o `<html>` no tema pedido (`?tema=dark`), não no gravado
// do site; o `KitProvider` (em `root.tsx`) mantém o mesmo depois de montar.
export const themeFromQuery = `(function(){var t=new URLSearchParams(location.search).get("tema");if(t==="light"||t==="dark"){var c=document.documentElement.classList;c.remove("light","dark");c.add(t);}})();`;
