// Lógica do bootstrap sem rede nem git: o estado vem pronto. Roda com o test
// runner do Node, em container: `node --test scripts/bootstrap-npm-package.test.mjs`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bootstrapProblems, publishArgs, tagCommands } from "./bootstrap-npm-package.mjs";

const ready = {
  pkg: { name: "@geminexus/reactify", version: "0.1.0" },
  branch: "main",
  dirty: false,
  ahead: 0,
  behind: 0,
  registry: null,
  npmUser: "dono",
};

describe("bootstrapProblems", () => {
  it("libera o bootstrap de um pacote novo, na main limpa e sincronizada", () => {
    assert.deepEqual(bootstrapProblems(ready), []);
  });

  it("recusa pacote privado e versão 0.0.0", () => {
    const problems = bootstrapProblems({ ...ready, pkg: { private: true, version: "0.0.0" } });
    assert.equal(problems.length, 2);
    assert.match(problems[0], /é privado/);
    assert.match(problems[1], /0\.0\.0/);
  });

  it("recusa fora da main, com árvore suja ou fora de sincronia com origin/main", () => {
    const problems = bootstrapProblems({ ...ready, branch: "x", dirty: true, ahead: 1, behind: 2 });
    assert.equal(problems.length, 3);
    assert.match(problems[0], /branch atual: x/);
    assert.match(problems[1], /não commitadas/);
    assert.match(problems[2], /1 à frente, 2 atrás/);
  });

  it("recusa pacote que já existe no npm: aí quem publica é o CI", () => {
    const [problem] = bootstrapProblems({ ...ready, registry: ["0.1.0"] });
    assert.match(problem, /já existe no npm \(1 versões\)/);
  });

  it("recusa sem credencial do npm", () => {
    const [problem] = bootstrapProblems({ ...ready, npmUser: null });
    assert.match(problem, /sem credencial do npm/);
  });
});

describe("publishArgs", () => {
  it("publica só o pacote, pelo pnpm do PATH (sem corepack)", () => {
    assert.deepEqual(publishArgs(), [
      "--filter",
      "@geminexus/reactify",
      "publish",
      "--access",
      "public",
      "--no-git-checks",
    ]);
  });
});

describe("tagCommands", () => {
  it("devolve os comandos de tag para o dono rodar no host, presos ao commit publicado", () => {
    assert.deepEqual(tagCommands("@geminexus/reactify@0.1.0", "abc1234"), [
      "git fetch --tags origin",
      "git tag @geminexus/reactify@0.1.0 abc1234",
      "git push origin @geminexus/reactify@0.1.0",
    ]);
  });
});
