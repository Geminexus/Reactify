// Modo mensagem do gate de termos (`check-forbidden.sh <arquivo>` ou `-`), o que
// o hook `commit-msg` usa. Os termos são montados em pedaços: escritos inteiros,
// o próprio gate reprovaria este arquivo. Roda com o test runner do Node, em
// container: `node --test scripts/check-forbidden.test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

const script = path.join(import.meta.dirname, "check-forbidden.sh");

function checkMessage(message) {
  return spawnSync("bash", [script, "-"], { input: message, encoding: "utf8" });
}

describe("check-forbidden.sh (mensagem)", () => {
  it("aprova mensagem limpa", () => {
    const result = checkMessage("fix(pacote) exports com default\n");
    assert.equal(result.status, 0, result.stderr);
  });

  it("reprova mensagem com termo da lista, pela entrada padrão", () => {
    for (const term of ["skill" + "-forge", "pdf" + "-maker", "cor" + "dix"]) {
      const result = checkMessage(`docs(repo) como no ${term}\n`);
      assert.equal(result.status, 1, term);
      assert.match(result.stderr, /termo proibido na mensagem/);
    }
  });

  it("lê a mensagem de um arquivo, como o hook recebe do git", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "check-forbidden-"));
    try {
      const file = path.join(dir, "COMMIT EDITMSG");
      writeFileSync(file, "feat(kit) igual ao " + "pdf" + "_maker\n");
      assert.equal(spawnSync("bash", [script, file], { encoding: "utf8" }).status, 1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("ignora as linhas de comentário que o git põe na mensagem", () => {
    const result = checkMessage("fix(kit) ajuste\n# " + "cor" + "dix\n");
    assert.equal(result.status, 0, result.stderr);
  });
});
