// Regra do gate de changeset sem git de verdade. Roda com o test runner do
// Node, em container: `node --test scripts/check-changeset.test.mjs`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { diffBase, needsChangeset } from "./check-changeset.mjs";

describe("diffBase", () => {
  it("usa a main local quando não há origin/main", () =>
    assert.equal(diffBase({ hasOrigin: false, originBehindMain: false }), "main"));

  it("usa a main local quando ela está à frente da origin/main (commits sem push)", () =>
    assert.equal(diffBase({ hasOrigin: true, originBehindMain: true }), "main"));

  it("usa a origin/main quando a main local ficou para trás", () =>
    assert.equal(diffBase({ hasOrigin: true, originBehindMain: false }), "origin/main"));
});

describe("needsChangeset", () => {
  it("exige changeset quando o pacote muda e nenhum .changeset/*.md entrou", () =>
    assert.equal(needsChangeset({ changed: ["packages/reactify/src/a.ts"], added: [] }), true));

  it("aceita quando entrou um changeset", () =>
    assert.equal(
      needsChangeset({ changed: ["packages/reactify/src/a.ts"], added: [".changeset/x.md"] }),
      false,
    ));

  it("ignora o README da pasta .changeset", () =>
    assert.equal(
      needsChangeset({ changed: ["packages/reactify/src/a.ts"], added: [".changeset/README.md"] }),
      true,
    ));

  it("não exige quando só a raiz ou os apps mudam", () =>
    assert.equal(
      needsChangeset({ changed: ["apps/storybook/x.ts", "Makefile"], added: [] }),
      false,
    ));
});
