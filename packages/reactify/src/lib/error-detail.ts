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

/**
 * O tipo da falha, que decide título, dica, ícone e "Tentar de novo" do erro
 * mostrado ao usuário (`QueryState`).
 */
export type ErrorKind =
  /** Sem status e sem conexão (`navigator.onLine === false`). */
  | "offline"
  /** Sem status, falha de rede (`TypeError` do fetch, `code: "ERR_NETWORK"`, status 0). */
  | "network"
  /** Falha do servidor (5xx). */
  | "server"
  /** Sessão ausente ou expirada (401). */
  | "unauthorized"
  /** Sem permissão (403). */
  | "forbidden"
  /** Item ou endereço inexistente (404). */
  | "notFound"
  /** O resto: outros 4xx e erro sem forma conhecida. */
  | "unknown";

/** Falha de rede sem status: o `TypeError` do fetch ou o `code: "ERR_NETWORK"` do axios. */
function isNetworkFailure(error: unknown): boolean {
  return error instanceof TypeError || field(error, "code") === "ERR_NETWORK";
}

/** Se há conexão: `options.online`, ou `navigator.onLine` (no servidor, `true`). */
function isOnline(online: boolean | undefined): boolean {
  if (online !== undefined) return online;
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

/**
 * Classifica a falha por estrutura, a partir de `errorStatus` e da forma do
 * erro (o kit não conhece o tipo de erro do app).
 *
 * @param options.online Se há conexão; existe para o teste (padrão: `navigator.onLine`).
 *
 * @example
 * errorKind({ status: 404 }); // "notFound"
 */
export function errorKind(error: unknown, options?: { online?: boolean }): ErrorKind {
  const status = errorStatus(error);
  if (status === undefined || status === 0) {
    if (status === 0 || isNetworkFailure(error)) {
      return isOnline(options?.online) ? "network" : "offline";
    }
    return "unknown";
  }
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "notFound";
  if (status >= 500) return "server";
  return "unknown";
}
