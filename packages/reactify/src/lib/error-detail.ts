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

/** Mensagens do `TypeError` que o fetch lança sem resposta: Chromium, Firefox e Safari. */
const FETCH_FAILURE =
  /^(failed to fetch|networkerror when attempting to fetch resource\.?|load failed)$/i;

/**
 * Conta como falha de rede, sem status: `code: "ERR_NETWORK"` (axios) ou o
 * `TypeError` do fetch com a mensagem dos navegadores ("Failed to fetch",
 * "NetworkError when attempting to fetch resource.", "Load failed"). Outro
 * `TypeError` é bug de código, não rede.
 */
function isNetworkFailure(error: unknown): boolean {
  if (field(error, "code") === "ERR_NETWORK") return true;
  return error instanceof TypeError && FETCH_FAILURE.test(error.message.trim());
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
 * @param options.online Se há conexão. Sem ele, lê o `navigator.onLine` no
 *   navegador e conta como conectado no servidor (SSR), onde não há
 *   `navigator`: na renderização do servidor, ou quando o app acompanha a
 *   conexão por conta própria, passe o estado dele (`{ online }`) para o
 *   `offline` sair certo.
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
