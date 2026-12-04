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
 * Garante, na montagem, que dá para tirar o campo da validação: o caminho
 * existe no schema e só atravessa objetos (com optional, nullable e default).
 * Refinement no caminho (`.refine`, `.superRefine`) não impede: o `omitPath`
 * o reaplica.
 */
export function assertOmittable(schema: z.ZodObject, path: string) {
  objectsAlong(schema, path);
}

/**
 * Sem a chave, com os refinements do objeto (`def.checks`) de volta: o `omit`
 * do Zod 4 lança em objeto refinado, então ele sai sem as regras e as recebe
 * de novo. A regra roda sobre o valor já sem a chave.
 */
function omitKey(object: z.ZodObject, key: string): z.ZodObject {
  const checks = object.def.checks ?? [];
  if (checks.length === 0) return object.omit({ [key]: true } as never) as z.ZodObject;
  const bare = object.clone({ ...object.def, checks: [] }) as z.ZodObject;
  const omitted = bare.omit({ [key]: true } as never) as z.ZodObject;
  return omitted.check(...(checks as never[])) as z.ZodObject;
}

/**
 * Tira um campo (nome com ponto para aninhado) do schema: desce pelos objetos,
 * tira a chave da folha e refaz cada pai com a chave trocada, mantendo
 * optional, nullable e default do caminho e os refinements de cada objeto.
 */
export function omitPath(schema: z.ZodObject, path: string): z.ZodObject {
  const [head, ...rest] = path.split(".");
  if (!(head in schema.shape)) return schema;
  if (rest.length === 0) return omitKey(schema, head);
  const { object, wrappers } = unwrapToObject(schema.shape[head] as z.ZodType, path);
  const inner = omitPath(object, rest.join("."));
  // `safeExtend` troca a chave sem perder os refinements (o `extend` lança neles).
  return schema.safeExtend({ [head]: rewrap(inner, wrappers) }) as z.ZodObject;
}
