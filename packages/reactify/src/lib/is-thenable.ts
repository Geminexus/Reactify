/** O valor é uma promessa (ou qualquer objeto com `then`), para tratar retorno síncrono ou assíncrono. */
export function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function";
}
