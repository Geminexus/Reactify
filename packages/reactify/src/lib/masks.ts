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
  cnpj: "CC.CCC.CCC/CCCC-##",
  phone: ["(##) ####-####", "(##) #####-####"],
  cep: "#####-###",
};

// Substitui os tokens padrão do motor (`#`, `@`, `*`) pelo vocabulário do kit.
const tokens: MaskTokens = {
  "#": { pattern: /[0-9]/ },
  A: { pattern: /[a-zA-Z]/ },
  X: { pattern: /./ },
};

// CNPJ alfanumérico: as 12 primeiras posições aceitam dígito ou letra (que
// vira maiúscula). O token `C` vale só no preset `cnpj`; num padrão do dev o
// `C` continua literal.
const cnpjTokens: MaskTokens = {
  ...tokens,
  C: { pattern: /[0-9A-Za-z]/, transform: (char: string) => char.toUpperCase() },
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
    tokens: mask === "cnpj" ? cnpjTokens : tokens,
    tokensReplace: true,
  });
}

/**
 * O `inputmode` que a máscara pede ao teclado do celular: `numeric` para
 * `cpf`, `cep` e padrões só de dígitos (`#`); `tel` para `phone`. O `cnpj`
 * aceita letras e a máscara por função não se sabe de antemão: ficam sem
 * `inputmode` (teclado de letras).
 */
export function maskInputMode(mask: MaskPattern | undefined): "numeric" | "tel" | undefined {
  if (mask === undefined || typeof mask === "function") return undefined;
  if (mask === "phone") return "tel";
  if (mask === "cpf" || mask === "cep") return "numeric";
  if (isPreset(mask)) return undefined;
  return /#/.test(mask) && !/[AX]/.test(mask) ? "numeric" : undefined;
}

/**
 * Formata `value` com o preset ou padrão. Preset desconhecido lança erro.
 *
 * @example
 * applyMask("52998224725", "cpf"); // "529.982.247-25"
 */
export function applyMask(value: string, mask: MaskPattern): string {
  return createMask(mask).masked(value);
}

/**
 * Devolve só o que foi digitado nos tokens da máscara, sem a pontuação fixa.
 *
 * @example
 * unmask("529.982.247-25", "cpf"); // "52998224725"
 */
export function unmask(value: string, mask: MaskPattern): string {
  return createMask(mask).unmasked(value);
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

/** O que a máscara precisa lembrar de uma digitação para pôr o cursor de volta. */
export interface TypedCaret {
  /** O texto do input até o cursor. */
  before: string;
  /** A pessoa acrescentou algo, ou está no fim do texto. */
  forward: boolean;
}

/** Lê o cursor do input logo depois da digitação; `shown` é o texto que ele mostrava antes. */
export function readTypedCaret(input: HTMLInputElement, shown: string): TypedCaret {
  const { value } = input;
  const position = input.selectionStart ?? value.length;
  return {
    before: value.slice(0, position),
    forward: position === value.length || value.length > shown.length,
  };
}

/**
 * Onde o cursor fica no texto já formatado. Para a frente, ele passa do
 * caractere fixo que a pessoa digitou (o traço do CEP). Ao apagar no meio, para
 * antes do fixo, para o próximo Backspace pegar um caractere dela; e, quando a
 * máscara remontou o começo do texto, vale a contagem dos caracteres digitados.
 */
export function caretAfterTyped(mask: Mask, masked: string, caret: TypedCaret): number {
  const before = mask.masked(caret.before);
  return caret.forward && masked.startsWith(before)
    ? before.length
    : caretAfterTokens(mask, masked, countTokens(mask, caret.before));
}
