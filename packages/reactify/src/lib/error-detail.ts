/** Campo de um valor desconhecido, sem supor o formato: `undefined` se não for objeto. */
function field(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null) return undefined;
  const read: unknown = Reflect.get(value, key);
  return read ?? undefined;
}

/**
 * Status HTTP do erro, lido por estrutura (o kit não conhece o tipo de erro do
 * app): `error.status`, ou `error.problem.status` quando o erro carrega um
 * Problem Details (RFC 7807) em `.problem`.
 */
export function errorStatus(error: unknown): number | undefined {
  const status = field(error, "status") ?? field(field(error, "problem"), "status");
  return typeof status === "number" ? status : undefined;
}

/**
 * Detalhe do servidor, quando o erro o expõe por estrutura (`error.problem.detail`
 * ou `error.detail`). Nunca a `message` crua, que pode vir em inglês ("Failed to fetch").
 */
export function errorDetail(error: unknown): string | undefined {
  const detail = field(field(error, "problem"), "detail") ?? field(error, "detail");
  return typeof detail === "string" && detail ? detail : undefined;
}
