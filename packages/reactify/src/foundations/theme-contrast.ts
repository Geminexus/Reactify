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
