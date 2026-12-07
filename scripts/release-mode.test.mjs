// Decisão do modo do release sem rede: a lista de changesets, a versão local e
// o `npm view` são simulados. Roda com `node --test scripts/release-mode.test.mjs`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pendingChangesets, releaseMode } from "./release-mode.mjs";

describe("pendingChangesets", () => {
  it("conta só os .md de changeset, sem o README", () => {
    assert.deepEqual(pendingChangesets(["README.md", "config.json", "boa-ideia.md"]), ["boa-ideia.md"]);
    assert.deepEqual(pendingChangesets(["README.md", "config.json"]), []);
  });
});

describe("releaseMode", () => {
  it("version quando há changeset pendente", () => {
    assert.equal(releaseMode({ changesets: ["a.md"], published: ["0.1.0"], version: "0.1.0" }), "version");
  });

  it("version vence mesmo com a versão local ainda não publicada", () => {
    assert.equal(releaseMode({ changesets: ["a.md"], published: [], version: "0.2.0" }), "version");
  });

  it("publish quando não há changeset e a versão local não está no npm", () => {
    assert.equal(releaseMode({ changesets: [], published: ["0.1.0"], version: "0.2.0" }), "publish");
  });

  it("none quando não há changeset e a versão já está no npm", () => {
    assert.equal(releaseMode({ changesets: [], published: ["0.1.0"], version: "0.1.0" }), "none");
  });
});
