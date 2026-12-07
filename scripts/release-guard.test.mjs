// Lógica do release-guard sem rede: `npm view` é simulado. Roda com o test
// runner do Node, em container: `node --test scripts/release-guard.test.mjs`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { npmViewVersions, releaseProblems } from "./release-guard.mjs";

const pkg = { name: "@geminexus/reactify", version: "0.1.0" };

describe("releaseProblems", () => {
  it("falha com orientação quando o pacote nunca foi publicado (E404)", () => {
    const problems = releaseProblems(pkg, null);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /publique a primeira versão com `make release:publish` .* e configure o Trusted Publisher/);
  });

  it("não publica nem falha quando a versão local já está no npm", () => {
    assert.deepEqual(releaseProblems(pkg, ["0.0.9", "0.1.0"]), []);
  });

  it("libera a versão nova sobre um pacote que já existe", () => {
    assert.deepEqual(releaseProblems(pkg, ["0.0.9"]), []);
  });
});

describe("npmViewVersions", () => {
  it("lê o array do npm 12 e a string única do npm 11", () => {
    assert.deepEqual(npmViewVersions('["0.1.0","0.2.0"]'), ["0.1.0", "0.2.0"]);
    assert.deepEqual(npmViewVersions('"0.1.0"'), ["0.1.0"]);
    assert.deepEqual(npmViewVersions(""), []);
  });
});
