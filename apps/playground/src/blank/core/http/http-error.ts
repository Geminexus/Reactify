import { isAxiosError } from "axios";

/**
 * O erro único da comunicação com o backend. Tem a forma que o kit lê por
 * estrutura (`errorStatus`, `errorDetail`, `errorKind`): `status`, `detail`
 * (a mensagem do servidor, quando há) e `code` (`ERR_NETWORK` sem resposta).
 */
export class HttpError extends Error {
  readonly status: number | undefined;
  readonly detail: string | undefined;
  readonly code: string | undefined;

  constructor(options: {
    message: string;
    status?: number;
    detail?: string;
    code?: string;
    cause?: unknown;
  }) {
    super(options.message, { cause: options.cause });
    this.name = "HttpError";
    this.status = options.status;
    this.detail = options.detail;
    this.code = options.code;
  }

  /** Converte o que o axios rejeitou; outro erro passa igual. */
  static from(error: unknown): unknown {
    if (!isAxiosError(error)) return error;
    const data: unknown = error.response?.data;
    const detail =
      typeof data === "object" &&
      data !== null &&
      "detail" in data &&
      typeof data.detail === "string"
        ? data.detail
        : undefined;
    return new HttpError({
      message: error.message,
      status: error.response?.status,
      detail,
      code: error.code,
      cause: error,
    });
  }
}
