// Regra do gate de changeset sem git de verdade. Roda com o test runner do
// Node, em container: `node --test scripts/check-changeset.test.mjs`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { needsChangeset } from "./check-changeset.mjs";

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
    assert.equal(needsChangeset({ changed: ["apps/docs/x.ts", "Makefile"], added: [] }), false));
});
