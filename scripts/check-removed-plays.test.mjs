import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { citesTest, playBalance, uncoveredPlayRemovals } from "./check-removed-plays.mjs";

const removing =
  "-  play: async ({ canvas }) => {\n-  play: async () => {}\n+  play: async () => {}";

describe("playBalance", () => {
  it("conta os play tirados e postos", () => {
    assert.deepEqual(playBalance(removing), { removed: 2, added: 1 });
    assert.deepEqual(playBalance("-  // play: comentário fora do início\n+const x = 1;"), {
      removed: 0,
      added: 0,
    });
  });
});

describe("citesTest", () => {
  it("acha o arquivo de teste na mensagem", () => {
    assert.equal(citesTest("Máscaras: packages/reactify/src/lib/masks.test.ts"), true);
    assert.equal(citesTest("cobre shots.test.mjs"), true);
    assert.equal(citesTest("removi as stories"), false);
  });
});

describe("uncoveredPlayRemovals", () => {
  it("acusa só o commit que tira play sem citar teste", () => {
    const commits = [
      { sha: "aaaaaaa1", message: "docs(storybook) enxuga\n\nsem citar", diff: removing },
      {
        sha: "bbbbbbb2",
        message: "docs(storybook) enxuga\n\nCobre: lib/x.test.ts",
        diff: removing,
      },
      { sha: "ccccccc3", message: "feat(x) muda", diff: "+  play: async () => {}" },
    ];
    assert.deepEqual(uncoveredPlayRemovals(commits), [
      { sha: "aaaaaaa1", subject: "docs(storybook) enxuga", removed: 1 },
    ]);
  });

  it("aceita a citação num commit posterior com o hash curto", () => {
    const commits = [
      { sha: "aaaaaaa1", message: "docs(storybook) enxuga", diff: removing },
      {
        sha: "ddddddd4",
        message: "test(storybook) cobertura\n\nCobre aaaaaaa: lib/x.test.ts",
        diff: "",
      },
    ];
    assert.deepEqual(uncoveredPlayRemovals(commits), []);
  });
});
