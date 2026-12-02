import type { Preview } from "@storybook/react-vite";

import type { KitDefaults } from "../src/lib/kit-defaults";
import { defaultMessages, type KitMessages } from "../src/lib/messages";
import { enUSMessages } from "../src/lib/messages/en-US";
import type { KitTheme } from "../src/lib/theme";

// Barras da vitrine do kit: o tema, o idioma e a densidade padrão do
// `KitProvider`. O decorator lê os globals daqui; a story que precisa de
// outro valor passa o próprio `globals`.

type GlobalTypes = NonNullable<Preview["globalTypes"]>;

/** Temas da barra: o valor do global (o da URL) e o tema do `KitProvider`. */
const kitThemes = { claro: "light", escuro: "dark" } as const satisfies Record<string, KitTheme>;

export type KitThemeGlobal = keyof typeof kitThemes;

/**
 * O tema escolhido na barra. Sem escolha, `system`: segue o
 * `prefers-color-scheme` do navegador. Valor fora da lista (URL editada à
 * mão) falha com mensagem.
 */
export function toolbarTheme(value: unknown): KitTheme {
  if (value === undefined) return "system";
  if (typeof value === "string" && Object.hasOwn(kitThemes, value)) {
    return kitThemes[value as KitThemeGlobal];
  }
  throw new Error(`Tema desconhecido na barra da vitrine: ${String(value)}`);
}

/**
 * A barra de tema, comum à vitrine do kit e ao Storybook do app. Sem valor
 * inicial: até a pessoa escolher, o tema segue o do sistema.
 */
export const KIT_THEME_GLOBAL_TYPES: GlobalTypes = {
  theme: {
    description: "Tema do KitProvider (claro ou escuro; sem escolha, o do sistema)",
    toolbar: {
      title: "Tema",
      icon: "paintbrush",
      items: [
        { value: "claro", title: "Claro", icon: "sun" },
        { value: "escuro", title: "Escuro", icon: "moon" },
      ],
      dynamicTitle: true,
    },
  },
};

/** Idiomas da barra: o `locale` da formatação e as mensagens do kit. */
const kitLocales = {
  "pt-BR": { locale: "pt-BR", messages: defaultMessages },
  "en-US": { locale: "en-US", messages: enUSMessages },
} as const satisfies Record<string, { locale: string; messages: KitMessages }>;

export type KitLocaleGlobal = keyof typeof kitLocales;

// Um objeto por valor, criado uma vez: o `defaults` do provider pede objeto
// estável, senão todo componente que lê padrões redesenha a cada render.
const densityDefaults = {
  compact: { global: { density: "compact" } },
  default: { global: { density: "default" } },
  comfortable: { global: { density: "comfortable" } },
} as const satisfies Record<string, KitDefaults>;

/** Opção da densidade que não passa padrão: cada peça fica no dela. */
const componentDensity = "component";

/**
 * O idioma escolhido na barra. Sem global (o Storybook do app não tem esta
 * barra), `undefined`: o provider fica no padrão. Valor fora da lista (URL
 * editada à mão) falha com mensagem, em vez de cair num idioma calado.
 */
export function toolbarLocale(value: unknown): (typeof kitLocales)[KitLocaleGlobal] | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "string" && Object.hasOwn(kitLocales, value)) {
    return kitLocales[value as KitLocaleGlobal];
  }
  throw new Error(`Idioma desconhecido na barra da vitrine: ${String(value)}`);
}

/**
 * Os `defaults` do provider para a densidade da barra. Sem global ou com
 * "Do componente", `undefined`: cada peça fica no próprio padrão. Valor fora
 * da lista falha com mensagem.
 */
export function toolbarDensity(value: unknown): KitDefaults | undefined {
  if (value === undefined || value === componentDensity) return undefined;
  if (typeof value === "string" && Object.hasOwn(densityDefaults, value)) {
    return densityDefaults[value as keyof typeof densityDefaults];
  }
  throw new Error(`Densidade desconhecida na barra da vitrine: ${String(value)}`);
}

export const KIT_GLOBAL_TYPES: GlobalTypes = {
  ...KIT_THEME_GLOBAL_TYPES,
  locale: {
    description: "Idioma do KitProvider (textos e formatação)",
    toolbar: {
      title: "Idioma",
      icon: "globe",
      items: [
        { value: "pt-BR", title: "Português (pt-BR)", right: "pt-BR" },
        { value: "en-US", title: "English (en-US)", right: "en-US" },
      ],
      dynamicTitle: true,
    },
  },
  density: {
    description: "Densidade padrão do KitProvider (defaults.global.density)",
    toolbar: {
      title: "Densidade",
      icon: "component",
      items: [
        { value: componentDensity, title: "Do componente" },
        // O título em pt-BR; à direita, o valor da prop `density`.
        { value: "compact", title: "Compacta", right: "compact" },
        { value: "default", title: "Padrão", right: "default" },
        { value: "comfortable", title: "Confortável", right: "comfortable" },
      ],
      dynamicTitle: true,
    },
  },
};

export const KIT_INITIAL_GLOBALS = {
  locale: "pt-BR" satisfies KitLocaleGlobal,
  density: componentDensity,
};

// Fundos com as superfícies do kit. O valor é o token, não um hex: o fundo
// acompanha o tema escolhido na barra.
export const KIT_BACKGROUNDS = {
  background: { name: "background", value: "var(--background)" },
  card: { name: "card", value: "var(--card)" },
  muted: { name: "muted", value: "var(--muted)" },
  secondary: { name: "secondary", value: "var(--secondary)" },
} as const;
