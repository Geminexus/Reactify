import { Mask, type MaskTokens } from "maska";

/** Máscaras prontas para documentos e contatos brasileiros. */
export const maskPresets = ["cpf", "cnpj", "phone", "cep"] as const;

export type MaskPreset = (typeof maskPresets)[number];

/**
 * Máscara de um campo de texto: um preset, um padrão (`#` dígito, `A` letra,
 * `X` qualquer caractere; o resto é fixo) ou uma função que recebe o texto
 * digitado e devolve o padrão a aplicar (máscara que muda com o tamanho).
 * O `string & {}` mantém a sugestão dos presets no editor sem fechar o padrão
 * livre.
 */
export type MaskPattern = MaskPreset | (string & {}) | ((value: string) => string);

// Telefone: fixo com 10 dígitos e celular com 11. Com duas máscaras, o motor
// usa a que comporta o que foi digitado.
const presetPatterns: Record<MaskPreset, string | string[]> = {
  cpf: "###.###.###-##",
  cnpj: "##.###.###/####-##",
  phone: ["(##) ####-####", "(##) #####-####"],
  cep: "#####-###",
};

// Substitui os tokens padrão do motor (`#`, `@`, `*`) pelo vocabulário do kit.
const tokens: MaskTokens = {
  "#": { pattern: /[0-9]/ },
  A: { pattern: /[a-zA-Z]/ },
  X: { pattern: /./ },
};

function isPreset(mask: MaskPattern): mask is MaskPreset {
  return typeof mask === "string" && (maskPresets as readonly string[]).includes(mask);
}

/**
 * O motor de máscara (`maska`) configurado para o padrão ou preset. Texto que
 * não é preset nem tem token (`#`, `A`, `X`) falha: um preset digitado errado
 * ("cfp") não vira um padrão literal calado.
 */
export function createMask(mask: MaskPattern): Mask {
  if (typeof mask === "string" && !isPreset(mask) && !/[#AX]/.test(mask)) {
    throw new Error(
      `Máscara desconhecida: "${mask}". Use um preset (${maskPresets.join(", ")}) ou um padrão com #, A ou X.`,
    );
  }
  return new Mask({
    mask: isPreset(mask) ? presetPatterns[mask] : mask,
    tokens,
    tokensReplace: true,
  });
}

/**
 * Quantos caracteres digitados (os que caem nos tokens) há em `text`. É a
 * medida que sobrevive à remontagem da máscara: o cursor depois do 4º dígito
 * continua depois do 4º dígito, ande a pontuação para onde andar.
 */
export function countTokens(mask: Mask, text: string): number {
  return mask.unmasked(mask.masked(text)).length;
}

/** Posição em `masked` logo depois do `count`-ésimo caractere digitado. */
export function caretAfterTokens(mask: Mask, masked: string, count: number): number {
  for (let position = 0; position <= masked.length; position += 1) {
    if (countTokens(mask, masked.slice(0, position)) >= count) return position;
  }
  return masked.length;
}
