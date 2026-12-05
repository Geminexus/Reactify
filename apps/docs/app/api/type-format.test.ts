import { describe, expect, it } from "vitest";

import { breakUnion, cleanType } from "./type-format";

describe("cleanType", () => {
  it("tira o undefined, os parênteses que envolvem tudo e o membro repetido", () => {
    expect(cleanType("(() => void) | undefined")).toBe("() => void");
    expect(cleanType("((item: R) => string) | ((item: R) => string)")).toBe("(item: R) => string");
    expect(cleanType('"a" | Record<"b" | "c", string>')).toBe('"a" | Record<"b" | "c", string>');
  });
});

describe("breakUnion", () => {
  it("quebra a união longa em linhas e mantém a curta numa só", () => {
    expect(breakUnion('"flat" | "tonal"')).toBe('"flat" | "tonal"');
    expect(breakUnion('"pedido-novo" | "pedido-pago" | "pedido-enviado" | "pedido-entregue"')).toBe(
      '"pedido-novo" | "pedido-pago"\n| "pedido-enviado" | "pedido-entregue"',
    );
  });

  it("não quebra no | de dentro de um tipo genérico ou de uma função", () => {
    const type = 'Partial<Record<"prependIcon" | "appendIcon" | "success" | "spinner", string>>';
    expect(breakUnion(type)).toBe(type);
  });
});
