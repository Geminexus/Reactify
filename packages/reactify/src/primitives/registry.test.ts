/// <reference types="vite/client" />
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import { registryProblems, type PrimitivesRegistry } from "../test/primitives-registry";

// O registro, os primitivos e as cópias entram pelo grafo de módulos (`?raw`),
// para o `vitest related`/`--changed` do `check:fast` rodar esta guarda quando
// qualquer um deles muda. `?raw` + JSON.parse: o tsconfig do pacote não liga
// `resolveJsonModule`.
const registrySource = import.meta.glob<string>("./registry.json", {
  query: "?raw",
  import: "default",
  eager: true,
});
const primitiveModules = import.meta.glob<string>("./*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});
const vendorModules = import.meta.glob<string>("../vendor/shadcn/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** `./card.tsx` → `card`. */
function nameOf(file: string): string {
  return file.slice(file.lastIndexOf("/") + 1).replace(/\.tsx$/, "");
}

function hashOf(content: string): string {
  return `sha256-${createHash("sha256").update(content, "utf8").digest("hex")}`;
}

const base = { cli: "4.23.1", style: "base-vega", syncedAt: null };

describe("registryProblems", () => {
  it("acusa cópia editada à mão, com a mensagem que orienta", () => {
    const registry: PrimitivesRegistry = {
      shadcn: base,
      primitives: { kbd: { status: "converted", hash: hashOf("original") } },
    };
    expect(
      registryProblems({ registry, primitiveNames: ["kbd"], vendorFiles: { kbd: "editado" } }),
    ).toEqual([
      "não edite `src/vendor/shadcn/kbd.tsx`; ajuste em `src/primitives/kbd.tsx` pela escada, ou rode `make primitives:sync NAMES=kbd`",
    ]);
  });

  it("aceita a cópia com o hash do registro", () => {
    const registry: PrimitivesRegistry = {
      shadcn: base,
      primitives: { kbd: { status: "converted", hash: hashOf("original") } },
    };
    expect(
      registryProblems({ registry, primitiveNames: ["kbd"], vendorFiles: { kbd: "original" } }),
    ).toEqual([]);
  });

  it("acusa converted sem cópia", () => {
    const registry: PrimitivesRegistry = {
      shadcn: base,
      primitives: { kbd: { status: "converted", hash: hashOf("x") } },
    };
    expect(registryProblems({ registry, primitiveNames: ["kbd"], vendorFiles: {} })).toEqual([
      "`kbd` está `converted` no registro, mas falta `src/vendor/shadcn/kbd.tsx`: rode `make primitives:sync NAMES=kbd`",
    ]);
  });

  it("acusa converted sem a camada em src/primitives", () => {
    const registry: PrimitivesRegistry = {
      shadcn: base,
      primitives: { kbd: { status: "converted", hash: hashOf("x") } },
    };
    expect(registryProblems({ registry, primitiveNames: [], vendorFiles: { kbd: "x" } })).toEqual([
      "`kbd` está `converted` no registro, mas falta `src/primitives/kbd.tsx`: escreva a camada que reexporta a cópia",
    ]);
  });

  it("acusa primitivo fora do registro", () => {
    const registry: PrimitivesRegistry = { shadcn: base, primitives: {} };
    expect(registryProblems({ registry, primitiveNames: ["novo"], vendorFiles: {} })).toEqual([
      "`src/primitives/novo.tsx` não está no registro (`src/primitives/registry.json`): marque o status",
    ]);
  });

  it("acusa cópia órfã (sem primitivo converted)", () => {
    const registry: PrimitivesRegistry = {
      shadcn: base,
      primitives: { solto: { status: "legacy" } },
    };
    expect(
      registryProblems({ registry, primitiveNames: ["solto"], vendorFiles: { solto: "x" } }),
    ).toEqual(["`src/vendor/shadcn/solto.tsx` não pertence a um primitivo `converted`"]);
  });

  it("aceita legacy, owned e kit sem cópia", () => {
    const registry: PrimitivesRegistry = {
      shadcn: base,
      primitives: { a: { status: "legacy" }, b: { status: "owned" }, c: { status: "kit" } },
    };
    expect(
      registryProblems({ registry, primitiveNames: ["a", "b", "c"], vendorFiles: {} }),
    ).toEqual([]);
  });
});

describe("registro do repositório", () => {
  it("o registro do repo bate com src/primitives e src/vendor/shadcn", () => {
    const registry = JSON.parse(Object.values(registrySource)[0] ?? "null") as PrimitivesRegistry;
    const primitiveNames = Object.keys(primitiveModules)
      .filter((file) => !/\.test\.tsx$/.test(file))
      .map(nameOf);
    const vendorFiles = Object.fromEntries(
      Object.entries(vendorModules).map(([file, content]) => [nameOf(file), content]),
    );
    expect(registryProblems({ registry, primitiveNames, vendorFiles })).toEqual([]);
  });
});
