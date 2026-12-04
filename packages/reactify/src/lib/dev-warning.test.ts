import { afterEach, describe, expect, it, vi } from "vitest";

import { warnOnce, warnRenamedProp } from "./dev-warning";

describe("dev-warning", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("emite cada mensagem uma vez só", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    warnOnce("dedupe: mensagem");
    warnOnce("dedupe: mensagem");
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("formata o aviso de prop renomeada", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    warnRenamedProp("Botao", "antiga", "nova");
    expect(spy).toHaveBeenCalledWith("Botao: `antiga` foi renomeada para `nova`.");
  });

  it("fica em silêncio em produção", () => {
    vi.stubEnv("NODE_ENV", "production");
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    warnOnce("producao: mensagem");
    expect(spy).not.toHaveBeenCalled();
  });
});
