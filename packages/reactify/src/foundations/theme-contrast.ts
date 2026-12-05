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
    background: "oklch(0.985 0.005 240)",
    foreground: "oklch(0.25 0.07 262)",
    card: "oklch(0.998 0.002 240)",
    "card-foreground": "oklch(0.25 0.07 262)",
    popover: "oklch(1 0 0)",
    "popover-foreground": "oklch(0.25 0.07 262)",
    primary: "oklch(0.56 0.1962 255.42)",
    "primary-foreground": "oklch(1 0 0)",
    secondary: "oklch(0.94 0.014 245)",
    "secondary-foreground": "oklch(0.25 0.07 262)",
    muted: "oklch(0.962 0.01 240)",
    "muted-foreground": "oklch(0.48 0.035 255)",
    accent: "oklch(0.925 0.02 245)",
    "accent-foreground": "oklch(0.25 0.07 262)",
    destructive: "oklch(0.5 0.17 40)",
    "destructive-foreground": "oklch(1 0 0)",
    brand: "oklch(0.5965 0.1962 255.42)",
    ring: "oklch(0.5965 0.1962 255.42)",
    input: "oklch(0.64 0.015 250)",
    border: "oklch(0.89 0.015 245)",
    sidebar: "oklch(0.97 0.01 240)",
    "sidebar-foreground": "oklch(0.25 0.07 262)",
    "sidebar-accent": "oklch(0.93 0.017 245)",
    "sidebar-accent-foreground": "oklch(0.25 0.07 262)",
    "sidebar-primary": "oklch(0.56 0.1962 255.42)",
    "sidebar-primary-foreground": "oklch(1 0 0)",
    "state-warning": "oklch(0.92 0.11 98)",
    "state-warning-foreground": "oklch(0.38 0.08 75)",
    "state-info": "oklch(0.91 0.06 355)",
    "state-info-foreground": "oklch(0.4 0.12 355)",
    "state-progress": "oklch(0.91 0.045 287)",
    "state-progress-foreground": "oklch(0.4 0.11 287)",
    "state-success": "oklch(0.91 0.07 155)",
    "state-success-foreground": "oklch(0.38 0.08 155)",
    "state-danger": "oklch(0.92 0.05 40)",
    "state-danger-foreground": "oklch(0.44 0.15 38)",
    "primary-outline": "oklch(0.48 0.1962 255.42)",
    "state-warning-solid": "oklch(0.84 0.15 92)",
    "state-warning-solid-foreground": "oklch(0.3 0.06 75)",
    "state-info-solid": "oklch(0.5 0.16 355)",
    "state-info-solid-foreground": "oklch(1 0 0)",
    "state-progress-solid": "oklch(0.5 0.14 287)",
    "state-progress-solid-foreground": "oklch(1 0 0)",
    "state-success-solid": "oklch(0.48 0.11 155)",
    "state-success-solid-foreground": "oklch(1 0 0)",
    "state-danger-solid": "oklch(0.52 0.18 32)",
    "state-danger-solid-foreground": "oklch(1 0 0)",
  },
  dark: {
    background: "oklch(0.19 0.035 258)",
    foreground: "oklch(0.96 0.012 240)",
    card: "oklch(0.22 0.038 258)",
    "card-foreground": "oklch(0.96 0.012 240)",
    popover: "oklch(0.24 0.04 258)",
    "popover-foreground": "oklch(0.96 0.012 240)",
    primary: "oklch(0.56 0.1962 255.42)",
    "primary-foreground": "oklch(1 0 0)",
    secondary: "oklch(0.28 0.04 258)",
    "secondary-foreground": "oklch(0.96 0.012 240)",
    muted: "oklch(0.25 0.038 258)",
    "muted-foreground": "oklch(0.76 0.03 245)",
    accent: "oklch(0.3 0.045 258)",
    "accent-foreground": "oklch(0.96 0.012 240)",
    destructive: "oklch(0.72 0.15 40)",
    "destructive-foreground": "oklch(0.165 0.004 60)",
    brand: "oklch(0.5965 0.1962 255.42)",
    ring: "oklch(0.603 0.1962 255.42)",
    input: "oklch(0.51 0.015 255)",
    border: "oklch(0.33 0.04 258)",
    sidebar: "oklch(0.21 0.036 258)",
    "sidebar-foreground": "oklch(0.96 0.012 240)",
    "sidebar-accent": "oklch(0.29 0.042 258)",
    "sidebar-accent-foreground": "oklch(0.96 0.012 240)",
    "sidebar-primary": "oklch(0.56 0.1962 255.42)",
    "sidebar-primary-foreground": "oklch(1 0 0)",
    "state-warning": "oklch(0.34 0.07 90)",
    "state-warning-foreground": "oklch(0.92 0.1 95)",
    "state-info": "oklch(0.32 0.07 355)",
    "state-info-foreground": "oklch(0.91 0.06 355)",
    "state-progress": "oklch(0.32 0.07 287)",
    "state-progress-foreground": "oklch(0.9 0.05 287)",
    "state-success": "oklch(0.32 0.06 155)",
    "state-success-foreground": "oklch(0.9 0.08 155)",
    "state-danger": "oklch(0.32 0.08 35)",
    "state-danger-foreground": "oklch(0.88 0.08 40)",
    "primary-outline": "oklch(0.74 0.15 255.42)",
    "state-warning-solid": "oklch(0.84 0.13 92)",
    "state-warning-solid-foreground": "oklch(0.165 0.004 60)",
    "state-info-solid": "oklch(0.78 0.11 355)",
    "state-info-solid-foreground": "oklch(0.165 0.004 60)",
    "state-progress-solid": "oklch(0.78 0.1 287)",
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
