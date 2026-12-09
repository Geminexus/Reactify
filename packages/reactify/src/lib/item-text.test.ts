import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { textOf } from "./item-text";

describe("textOf", () => {
  afterEach(() => vi.restoreAllMocks());

  it("devolve o texto e o número como texto", () => {
    expect(textOf("Pedidos", undefined, "X")).toBe("Pedidos");
    expect(textOf(12, undefined, "X")).toBe("12");
  });

  it("junta lista de texto e número", () => {
    expect(textOf(["Pedidos ", 3], undefined, "X")).toBe("Pedidos 3");
  });

  it("usa o textValue quando o rótulo não é texto", () => {
    expect(textOf(createElement("b", null, "Novo"), "Novo", "X")).toBe("Novo");
  });

  it("avisa uma vez e devolve undefined sem textValue", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const label = createElement("b", null, "Novo");
    expect(textOf(label, undefined, "ItemTeste")).toBeUndefined();
    textOf(label, undefined, "ItemTeste");
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]?.[0]).toContain(
      "ItemTeste: rótulo que não é texto pede `textValue`",
    );
  });

  it("rótulo vazio não avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(textOf(null, undefined, "X")).toBeUndefined();
    expect(error).not.toHaveBeenCalled();
  });
});
