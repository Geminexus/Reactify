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

const never = new Promise<string>(() => {});
function Hangs() {
  return createElement(Suspense, { fallback: null }, createElement(NeverResolves));
}
function NeverResolves() {
  return createElement("p", null, use(never));
}

const at = (id: string) => ({ id, file: `examples/campos-de-escolha/${id}.example.tsx` });

describe("assertExampleRenders", () => {
  it("passa quando o exemplo desenha, mesmo esperando um dado", async () => {
    await expect(assertExampleRenders(at("pedidos-ok"), Ok)).resolves.toBeUndefined();
    await expect(assertExampleRenders(at("pedidos-espera"), Waits)).resolves.toBeUndefined();
  });

  it("lança dizendo o exemplo, o arquivo e o erro quando ele quebra ao desenhar", async () => {
    await expect(assertExampleRenders(at("cliente-formulario"), Broken)).rejects.toThrow(
      /"cliente-formulario" \(examples\/campos-de-escolha\/cliente-formulario\.example\.tsx\).*customers is not iterable/s,
    );
  });

  it("acusa também o erro dentro de um Suspense, que o HTML esconderia no fallback", async () => {
    await expect(assertExampleRenders(at("pedidos-suspense"), BrokenInSuspense)).rejects.toThrow(
      /customers is not iterable/,
    );
  });

  it("lança, em vez de travar o build, quando o exemplo suspende e não resolve", async () => {
    await expect(
      assertExampleRenders(at("pedidos-trava"), Hangs, { timeoutMs: 50 }),
    ).rejects.toThrow(/"pedidos-trava".*suspende e não resolve/s);
  });
});
