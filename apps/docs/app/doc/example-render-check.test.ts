import { createElement, Suspense, use } from "react";
import { describe, expect, it } from "vitest";

import { assertExampleRenders } from "./example-render-check.server";

function Ok() {
  return createElement("form", null, createElement("button", { type: "submit" }, "Salvar"));
}

function Broken(): never {
  throw new Error("customers is not iterable");
}

const late = Promise.resolve("Pedido 1042");
function Waits() {
  return createElement("p", null, use(late));
}

function BrokenInSuspense() {
  return createElement(Suspense, { fallback: null }, createElement(Broken));
}

describe("assertExampleRenders", () => {
  it("passa quando o exemplo desenha, mesmo esperando um dado", async () => {
    await expect(assertExampleRenders("pedidos-ok", Ok)).resolves.toBeUndefined();
    await expect(assertExampleRenders("pedidos-espera", Waits)).resolves.toBeUndefined();
  });

  it("lança dizendo o exemplo, o arquivo e o erro quando ele quebra ao desenhar", async () => {
    await expect(
      assertExampleRenders("campos-de-escolha-cliente-formulario", Broken),
    ).rejects.toThrow(
      /"campos-de-escolha-cliente-formulario".*examples\/<slug>\/<nome>\.example\.tsx.*customers is not iterable/s,
    );
  });

  it("acusa também o erro dentro de um Suspense, que o HTML esconderia no fallback", async () => {
    await expect(assertExampleRenders("pedidos-suspense", BrokenInSuspense)).rejects.toThrow(
      /customers is not iterable/,
    );
  });
});
