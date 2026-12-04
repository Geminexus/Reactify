import {
  CONTRAST_PAIRS,
  compositeOver,
  contrastRatio,
  type ContrastPair,
  type KitThemeToken,
} from "./contrast";

/**
 * Valor de cada token obrigatório (`kitThemeTokens`) de um tema, já resolvido:
 * `oklch(L C H)` ou hex, sem `var()` nem alfa.
 */
export type KitThemeValues = Readonly<Record<KitThemeToken, string>>;

/**
 * Valores resolvidos dos temas claro e escuro do kit, com a marca padrão
 * (`--brand` do `tokens.css`). Ponto de partida para um tema próprio: copie,
 * troque os tokens que ele redefine e passe a `checkThemeContrast`. Um teste
 * do kit confere que são os mesmos valores que o `tokens.css` resolve.
 *
 * @example
 * const oceanLight = { ...kitThemeValues.light, primary: "oklch(0.45 0.09 220)" };
 */
export const kitThemeValues: { light: KitThemeValues; dark: KitThemeValues } = {
  light: {
    background: "oklch(0.985 0.004 85)",
    foreground: "oklch(0.2 0.008 55)",
    card: "oklch(0.995 0.002 85)",
    "card-foreground": "oklch(0.2 0.008 55)",
    popover: "oklch(1 0 0)",
    "popover-foreground": "oklch(0.2 0.008 55)",
    primary: "oklch(0.56 0.225 20.55)",
    "primary-foreground": "oklch(1 0 0)",
    secondary: "oklch(0.935 0.008 80)",
    "secondary-foreground": "oklch(0.2 0.008 55)",
    muted: "oklch(0.955 0.006 80)",
    "muted-foreground": "oklch(0.48 0.012 60)",
    accent: "oklch(0.925 0.01 80)",
    "accent-foreground": "oklch(0.2 0.008 55)",
    destructive: "oklch(0.5 0.17 40)",
    "destructive-foreground": "oklch(1 0 0)",
    brand: "oklch(0.603 0.233 20.55)",
    ring: "oklch(0.603 0.233 20.55)",
    input: "oklch(0.64 0.01 70)",
    border: "oklch(0.885 0.008 75)",
    sidebar: "oklch(0.965 0.006 80)",
    "sidebar-foreground": "oklch(0.2 0.008 55)",
    "sidebar-accent": "oklch(0.92 0.01 80)",
    "sidebar-accent-foreground": "oklch(0.2 0.008 55)",
    "sidebar-primary": "oklch(0.56 0.225 20.55)",
    "sidebar-primary-foreground": "oklch(1 0 0)",
    "state-warning": "oklch(0.92 0.11 98)",
    "state-warning-foreground": "oklch(0.38 0.08 75)",
    "state-info": "oklch(0.91 0.06 355)",
    "state-info-foreground": "oklch(0.4 0.12 355)",
    "state-progress": "oklch(0.91 0.05 245)",
    "state-progress-foreground": "oklch(0.4 0.11 250)",
    "state-success": "oklch(0.91 0.07 155)",
    "state-success-foreground": "oklch(0.38 0.08 155)",
    "state-danger": "oklch(0.92 0.05 40)",
    "state-danger-foreground": "oklch(0.44 0.15 38)",
    "primary-outline": "oklch(0.48 0.2 20.55)",
    "state-warning-solid": "oklch(0.84 0.15 92)",
    "state-warning-solid-foreground": "oklch(0.3 0.06 75)",
    "state-info-solid": "oklch(0.5 0.16 355)",
    "state-info-solid-foreground": "oklch(1 0 0)",
    "state-progress-solid": "oklch(0.5 0.14 250)",
    "state-progress-solid-foreground": "oklch(1 0 0)",
    "state-success-solid": "oklch(0.48 0.11 155)",
    "state-success-solid-foreground": "oklch(1 0 0)",
    "state-danger-solid": "oklch(0.52 0.18 32)",
    "state-danger-solid-foreground": "oklch(1 0 0)",
  },
  dark: {
    background: "oklch(0.165 0.004 60)",
    foreground: "oklch(0.95 0.006 85)",
    card: "oklch(0.195 0.005 60)",
    "card-foreground": "oklch(0.95 0.006 85)",
    popover: "oklch(0.215 0.005 60)",
    "popover-foreground": "oklch(0.95 0.006 85)",
    primary: "oklch(0.56 0.225 20.55)",
    "primary-foreground": "oklch(1 0 0)",
    secondary: "oklch(0.265 0.006 60)",
    "secondary-foreground": "oklch(0.95 0.006 85)",
    muted: "oklch(0.235 0.005 60)",
    "muted-foreground": "oklch(0.72 0.01 75)",
    accent: "oklch(0.285 0.007 60)",
    "accent-foreground": "oklch(0.95 0.006 85)",
    destructive: "oklch(0.72 0.15 40)",
    "destructive-foreground": "oklch(0.165 0.004 60)",
    brand: "oklch(0.603 0.233 20.55)",
    ring: "oklch(0.603 0.233 20.55)",
    input: "oklch(0.51 0.008 60)",
    border: "oklch(0.3 0.006 60)",
    sidebar: "oklch(0.185 0.005 60)",
    "sidebar-foreground": "oklch(0.95 0.006 85)",
    "sidebar-accent": "oklch(0.27 0.007 60)",
    "sidebar-accent-foreground": "oklch(0.95 0.006 85)",
    "sidebar-primary": "oklch(0.56 0.225 20.55)",
    "sidebar-primary-foreground": "oklch(1 0 0)",
    "state-warning": "oklch(0.34 0.07 90)",
    "state-warning-foreground": "oklch(0.92 0.1 95)",
    "state-info": "oklch(0.32 0.07 355)",
    "state-info-foreground": "oklch(0.91 0.06 355)",
    "state-progress": "oklch(0.32 0.07 250)",
    "state-progress-foreground": "oklch(0.9 0.06 245)",
    "state-success": "oklch(0.32 0.06 155)",
    "state-success-foreground": "oklch(0.9 0.08 155)",
    "state-danger": "oklch(0.32 0.08 35)",
    "state-danger-foreground": "oklch(0.88 0.08 40)",
    "primary-outline": "oklch(0.74 0.15 20.55)",
    "state-warning-solid": "oklch(0.84 0.13 92)",
    "state-warning-solid-foreground": "oklch(0.165 0.004 60)",
    "state-info-solid": "oklch(0.78 0.11 355)",
    "state-info-solid-foreground": "oklch(0.165 0.004 60)",
    "state-progress-solid": "oklch(0.78 0.1 245)",
    "state-progress-solid-foreground": "oklch(0.165 0.004 60)",
    "state-success-solid": "oklch(0.78 0.12 155)",
    "state-success-solid-foreground": "oklch(0.165 0.004 60)",
    "state-danger-solid": "oklch(0.74 0.14 38)",
    "state-danger-solid-foreground": "oklch(0.165 0.004 60)",
  },
};

/** Par de contraste que o tema não passa, com a razão medida. */
export interface ThemeContrastFailure {
  pair: ContrastPair;
  ratio: number;
}

/**
 * Confere um tema contra os mesmos pares de contraste que os temas claro e
 * escuro do kit passam (`CONTRAST_PAIRS`) e devolve os que reprovam; lista
 * vazia é tema aprovado.
 *
 * `base` é o tema de baixo, o que decide a opacidade dos fundos tingidos
 * (`bg-destructive/10` no claro, `/20` no escuro): `"dark"` para um tema
 * próprio aplicado dentro de `.dark`. Token sem valor ou em notação que o
 * contraste não lê falha explícito.
 *
 * @example
 * const failures = checkThemeContrast(oceanThemeValues);
 * for (const { pair, ratio } of failures) {
 *   console.error(`${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`);
 * }
 */
export function checkThemeContrast(
  values: KitThemeValues,
  base: "light" | "dark" = "light",
): ThemeContrastFailure[] {
  const read = (token: KitThemeToken): string => {
    const value = values[token] as string | undefined;
    if (value === undefined || value.trim() === "") {
      throw new Error(`Tema sem valor para --${token}`);
    }
    return value;
  };
  return CONTRAST_PAIRS.flatMap((pair) => {
    const solidBg = read(pair.bg);
    const bg = pair.bgTint
      ? compositeOver(solidBg, pair.bgTint[base], read(pair.tintOver ?? "background"))
      : solidBg;
    const ratio = contrastRatio(read(pair.fg), bg);
    return ratio < pair.min ? [{ pair, ratio }] : [];
  });
}
