// Regras da checagem dos guias sem git de verdade. Roda com o test runner do
// Node, em container: `node --test scripts/check-docs.test.mjs`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkGuide,
  fillGenerated,
  makeTargets,
  responsiveBlock,
  skillsBlock,
} from "./check-docs.mjs";

const makefile = "code\\:verify: tools-image ## x\n\tpnpm\nfmt-file: tools-image\nRUN := docker\n";
const files = [
  "packages/reactify/src/components/form/fields/conventional.tsx",
  "docs/agents/release.md",
];

describe("makeTargets", () => {
  it("lê os alvos, sem as atribuições", () => {
    assert.deepEqual([...makeTargets(makefile)].sort(), ["code:verify", "fmt-file"]);
  });
});

describe("checkGuide", () => {
  const targets = makeTargets(makefile);

  it("aceita alvo e caminho que existem, pelo fim do caminho", () => {
    const text = "Rode `make code:verify`; veja `fields/conventional.tsx` e `docs/agents/`.";
    assert.deepEqual(checkGuide("G.md", text, files, targets), []);
  });

  it("acusa alvo e caminho inexistentes e aceita pasta ignorada", () => {
    const text = "Rode `make code:lint`; veja `stories/primitives/` e `.cache/shots/`.";
    const ignored = (path) => path === ".cache/shots";
    const problems = checkGuide("G.md", text, files, targets, ignored);
    assert.equal(problems.length, 2);
    assert.match(problems[0], /o alvo "code:lint" não existe/);
    assert.match(problems[1], /`stories\/primitives\/`: o caminho não existe/);
  });

  it("ignora o que não é caminho (placeholder, URL, pacote)", () => {
    const text = "`examples/<slug>/` `https://x.dev/a.md` `@geminexus/reactify/helpers`";
    assert.deepEqual(checkGuide("G.md", text, files, targets), []);
  });
});

describe("blocos gerados", () => {
  it("preenche o bloco vazio ou velho e deixa o desconhecido", () => {
    const text =
      "a\n<!-- gerado:skills -->\n<!-- /gerado -->\nb\n<!-- gerado:outro -->\nx\n<!-- /gerado -->";
    const filled = fillGenerated(text, { skills: skillsBlock(["tdd", "git-commit"]) });
    assert.equal(
      filled,
      "a\n<!-- gerado:skills -->\n\n  `git-commit`, `tdd`\n\n<!-- /gerado -->\nb\n<!-- gerado:outro -->\nx\n<!-- /gerado -->",
    );
    assert.equal(fillGenerated(filled, { skills: skillsBlock(["tdd", "git-commit"]) }), filled);
  });

  it("lista as props por breakpoint por prop, sem o hide", () => {
    const apis = [
      {
        name: "Stack",
        props: [
          { name: "gap", responsive: true },
          { name: "hide", responsive: true },
        ],
      },
      { name: "Row", props: [{ name: "gap", responsive: true }, { name: "as" }] },
    ];
    assert.equal(responsiveBlock(apis), "- `gap`: Row, Stack");
  });
});
