// Saídas simuladas do `tsc --pretty false` contra a lista fechada. Roda com o
// test runner do Node, em container: `node --test scripts/consumer-types/`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { KNOWN_THIRD_PARTY, classifyTscOutput } from "./classify.mjs";

const cwd = "/repo/packages/reactify";
const repoRoot = "/repo";
const [motion] = KNOWN_THIRD_PARTY;
const knownLine = `../../node_modules/framer-motion/dist/index.d.ts(165,11): error TS2320: ${motion.message}`;
const detail = "  Named property 'pathLength' of types ... are not identical.";

function classify(output, status) {
  return classifyTscOutput({ output, status, cwd, repoRoot });
}

describe("classifyTscOutput", () => {
  it("aceita só o erro conhecido, no caminho da raiz", () => {
    assert.deepEqual(classify(`${knownLine}\n${detail}\n`, 2), { ok: true, problems: [] });
  });

  it("recusa a mesma mensagem numa cópia aninhada do pacote", () => {
    const nested = knownLine.replace("../../node_modules/", "../../x/node_modules/");
    const result = classify(`${nested}\n`, 2);
    assert.equal(result.ok, false);
    assert.deepEqual(result.problems, [
      `tsc tem 1 erro(s) e só 0 casam a lista:\n${nested}`,
      "exceção não usada: remova TS2320 em node_modules/framer-motion/dist/index.d.ts da lista",
    ]);
  });

  it("recusa o arquivo conhecido em outra linha ou com outra mensagem", () => {
    const otherLine = knownLine.replace("(165,11)", "(166,11)");
    const otherMessage = knownLine.replace("'MotionStyle'", "'OtherStyle'");
    assert.equal(classify(`${otherLine}\n`, 2).ok, false);
    assert.equal(classify(`${otherMessage}\n`, 2).ok, false);
  });

  it("falha quando a exceção não é usada", () => {
    assert.deepEqual(classify("", 0), {
      ok: false,
      problems: [
        "exceção não usada: remova TS2320 em node_modules/framer-motion/dist/index.d.ts da lista",
      ],
    });
  });

  it("falha com erro global sem arquivo somado ao conhecido", () => {
    const global = "error TS5023: Unknown compiler option 'foo'.";
    assert.deepEqual(classify(`${global}\n${knownLine}\n`, 1), {
      ok: false,
      problems: [`tsc tem 2 erro(s) e só 1 casam a lista:\n${global}`],
    });
  });

  it("falha com linha de erro não casada mesmo com status 0", () => {
    const stray = "src/a.ts(1,1): error TS2322: Type 'x' is not assignable to type 'y'.";
    assert.deepEqual(classify(`${stray}\n${knownLine}\n`, 0), {
      ok: false,
      problems: [`tsc tem 2 erro(s) e só 1 casam a lista:\n${stray}`],
    });
  });

  it("falha com status de erro sem nenhuma linha de erro", () => {
    const result = classify("Segmentation fault\n", 134);
    assert.equal(result.ok, false);
    assert.equal(result.problems[0], 'tsc saiu com status 134 sem nenhuma linha "error TS"');
  });
});
