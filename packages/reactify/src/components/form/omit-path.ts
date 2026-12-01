import { z } from "zod";

/** Envoltórios que o caminho atravessa até o objeto, refeitos na volta. */
type Wrapper =
  { kind: "optional" } | { kind: "nullable" } | { kind: "default"; defaultValue: unknown };

function unwrapToObject(
  schema: z.ZodType,
  path: string,
): { object: z.ZodObject; wrappers: Wrapper[] } {
  const wrappers: Wrapper[] = [];
  let current: z.ZodType = schema;
  for (;;) {
    if (current instanceof z.ZodObject) return { object: current, wrappers };
    if (current instanceof z.ZodOptional) {
      wrappers.push({ kind: "optional" });
      current = current.unwrap() as z.ZodType;
    } else if (current instanceof z.ZodNullable) {
      wrappers.push({ kind: "nullable" });
      current = current.unwrap() as z.ZodType;
    } else if (current instanceof z.ZodDefault) {
      wrappers.push({ kind: "default", defaultValue: current.def.defaultValue });
      current = current.unwrap() as z.ZodType;
    } else {
      throw new Error(
        `FormBuilder: "show" em "${path}" atravessa um schema que não é objeto (só objeto, optional, nullable e default).`,
      );
    }
  }
}

function rewrap(object: z.ZodType, wrappers: Wrapper[]): z.ZodType {
  return wrappers.reduceRight<z.ZodType>((inner, wrapper) => {
    if (wrapper.kind === "optional") return inner.optional();
    if (wrapper.kind === "nullable") return inner.nullable();
    return inner.default(wrapper.defaultValue as never);
  }, object);
}

function hasChecks(object: z.ZodObject) {
  return (object.def.checks?.length ?? 0) > 0;
}

/**
 * Objetos que o caminho atravessa, da raiz até o pai da folha. Falha explícito
 * se o caminho não existe no schema ou passa por algo que não é objeto.
 */
function objectsAlong(schema: z.ZodObject, path: string): z.ZodObject[] {
  const keys = path.split(".");
  const objects = [schema];
  let current = schema;
  for (const key of keys.slice(0, -1)) {
    const child = current.shape[key] as z.ZodType | undefined;
    if (!child) throw new Error(`FormBuilder: "show" em "${path}": "${key}" não existe no schema.`);
    current = unwrapToObject(child, path).object;
    objects.push(current);
  }
  return objects;
}

/**
 * Garante, na montagem, que dá para tirar o campo da validação: `omit` e
 * `extend` do Zod 4 lançam em objeto com refinements (`.refine`,
 * `.superRefine`), o que travaria o envio em silêncio. Melhor falhar já.
 */
export function assertOmittable(schema: z.ZodObject, path: string) {
  if (objectsAlong(schema, path).some(hasChecks)) {
    throw new Error(
      `FormBuilder: "show" em "${path}" não funciona com schema que tem refine/superRefine no objeto do caminho. Tire o refinement desse objeto ou não use "show" neste campo.`,
    );
  }
}

/**
 * Tira um campo (nome com ponto para aninhado) do schema: desce pelos objetos,
 * aplica `omit` na folha e refaz cada pai com `extend`, mantendo optional,
 * nullable e default do caminho.
 */
export function omitPath(schema: z.ZodObject, path: string): z.ZodObject {
  const [head, ...rest] = path.split(".");
  if (!(head in schema.shape)) return schema;
  if (rest.length === 0) return schema.omit({ [head]: true } as never) as z.ZodObject;
  const { object, wrappers } = unwrapToObject(schema.shape[head] as z.ZodType, path);
  const inner = omitPath(object, rest.join("."));
  return schema.extend({ [head]: rewrap(inner, wrappers) }) as z.ZodObject;
}
