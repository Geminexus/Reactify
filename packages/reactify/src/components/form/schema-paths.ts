import { z } from "zod";

/** Tira optional, nullable e default de cima, até o schema que de fato descreve o valor. */
function unwrap(schema: z.ZodType): z.ZodType {
  let current = schema;
  for (;;) {
    if (
      current instanceof z.ZodOptional ||
      current instanceof z.ZodNullable ||
      current instanceof z.ZodDefault
    ) {
      current = current.unwrap() as z.ZodType;
    } else {
      return current;
    }
  }
}

/**
 * Se o campo do caminho é opcional no schema. Desce por objeto (através de
 * `optional`, `nullable` e `default`) e por array no segmento numérico
 * (`itens.0.qtd`). Devolve `isOptional()` do schema da folha, ou `undefined`
 * quando o caminho não existe (ou passa por algo que não é objeto nem array).
 * É o que decide a marca de obrigatório e o `aria-required` do campo. O
 * `z.boolean()` conta como opcional (`false` é válido); só `z.literal(true)`
 * obriga.
 */
export function isOptionalPath(schema: z.ZodObject, path: string): boolean | undefined {
  let leaf: z.ZodType = schema;
  for (const key of path.split(".")) {
    const parent = unwrap(leaf);
    let child: z.ZodType | undefined;
    if (parent instanceof z.ZodObject) {
      child = Object.hasOwn(parent.shape, key) ? (parent.shape[key] as z.ZodType) : undefined;
    } else if (parent instanceof z.ZodArray && /^\d+$/.test(key)) {
      child = parent.element as z.ZodType;
    }
    if (!child) return undefined;
    leaf = child;
  }
  // `false` é um valor válido do `z.boolean()`: marcar ou não é escolha, não
  // pendência. Só `z.literal(true)` (termos de aceite) obriga a marcar.
  if (unwrap(leaf) instanceof z.ZodBoolean) return true;
  return leaf.isOptional();
}
