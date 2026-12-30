import { warnOnce } from "./dev-warning";
import type { KitFontConfig, KitRadius } from "./kit-init";

/** Os nomes dos temas prontos do kit. */
export const themePresetNames = [
  "default",
  "graphite",
  "forest",
  "lagoon",
  "iris",
  "honey",
  "rose",
] as const;

/** O nome de um tema pronto do kit. */
export type ThemePresetName = (typeof themePresetNames)[number];

/**
 * Os valores de um tema pronto: as mesmas chaves visuais do `createKit`,
 * todas preenchidas, para a troca de um tema por outro não deixar resto do
 * anterior.
 */
export interface ThemePresetConfig {
  brand: string;
  brandAccent: string;
  /** De onde saem os neutros: o fundo, o cartão e a borda puxam para a marca do tema. */
  neutral: string;
  radius: KitRadius;
  /** Só pilhas de fonte do sistema: o tema não pede fonte que o app não carregou. */
  font: KitFontConfig;
}

/** Um tema pronto: o nome e os valores. */
export interface ThemePreset {
  name: ThemePresetName;
  config: ThemePresetConfig;
}

// Título em serifa, só com fontes do sistema. A pilha tem uma serifa em cada
// plataforma: `ui-serif` e Iowan (macOS e iOS), Georgia e Cambria (Windows),
// Noto Serif (Android e Linux) e, por fim, a serifa padrão do navegador.
const SERIF_DISPLAY =
  'ui-serif, "Iowan Old Style", Georgia, Cambria, "Noto Serif", "Times New Roman", serif';

// O neutro do tema padrão é o literal do `tokens.css`: com ele, os neutros
// ficam exatamente os do kit sem tema.
const DEFAULT_NEUTRAL = "oklch(0.5965 0.1962 255.42)";

/**
 * Os temas prontos do kit, na ordem da galeria: `default` (o azul do kit),
 * `graphite` (neutro, cantos justos), `forest` (verde), `lagoon` (teal, cantos
 * largos), `iris` (violeta), `honey` (ocre, cantos retos, título em serifa) e
 * `rose` (rosa, cantos em pílula). Cada um é só um
 * conjunto de valores do `createKit`; nos dois temas (claro e escuro) a marca
 * e o que deriva dela passam o contraste do kit.
 *
 * @example
 * // Um seletor de tema do app: os nomes vêm daqui, os rótulos são do app.
 * themePresets.map(({ name, config }) => ({ value: name, color: config.brand }));
 */
export const themePresets: readonly ThemePreset[] = [
  {
    name: "default",
    config: {
      brand: "#087cf0",
      brandAccent: "#00cbb9",
      neutral: DEFAULT_NEUTRAL,
      radius: "md",
      font: {},
    },
  },
  {
    name: "graphite",
    // Azul-aço com croma: o primário de uma marca quase cinza lia como desabilitado.
    config: {
      brand: "#4a6fa5",
      brandAccent: "#0ea5e9",
      neutral: "oklch(0.55 0.03 257)",
      radius: "sm",
      font: {},
    },
  },
  {
    name: "forest",
    config: {
      brand: "#15803d",
      brandAccent: "#eab308",
      neutral: "oklch(0.55 0.1 150)",
      radius: "md",
      font: {},
    },
  },
  {
    name: "lagoon",
    config: {
      brand: "#0d9488",
      brandAccent: "#6366f1",
      neutral: "oklch(0.6 0.09 190)",
      radius: "lg",
      font: {},
    },
  },
  {
    name: "iris",
    config: {
      brand: "#8b5cf6",
      brandAccent: "#ec4899",
      neutral: "oklch(0.6 0.12 290)",
      radius: "lg",
      font: {},
    },
  },
  {
    name: "honey",
    config: {
      brand: "#b7791f",
      brandAccent: "#0d9488",
      neutral: "oklch(0.62 0.09 70)",
      radius: "none",
      font: { display: SERIF_DISPLAY },
    },
  },
  {
    name: "rose",
    config: {
      brand: "#d6268a",
      brandAccent: "#f59e0b",
      neutral: "oklch(0.59 0.1 352)",
      radius: "full",
      font: {},
    },
  },
];

/**
 * Os valores de um tema pronto, para espalhar no `createKit` (ou passar ao
 * `updateConfig` do `useKitConfig()`). O que vier depois no objeto vence: o
 * tema é o ponto de partida, e o app troca a chave que quiser. Nome que não
 * existe avisa em dev e devolve o tema `default`.
 *
 * @example
 * export const kit = createKit({ ...themePreset("forest"), locale: "pt-BR" });
 *
 * @example
 * // O tema com a marca do app.
 * export const kit = createKit({ ...themePreset("honey"), brand: "#9a3412" });
 */
export function themePreset(name: ThemePresetName): ThemePresetConfig {
  const found = themePresets.find((preset) => preset.name === name);
  if (!found) {
    warnOnce(
      `themePreset: o tema "${String(name)}" não existe. Os temas são ${themePresetNames.join(", ")}.`,
    );
  }
  const { config } = found ?? themePresets[0]!;
  // Cópia: quem recebe pode mexer sem alterar o tema do kit.
  return { ...config, font: { ...config.font } };
}
