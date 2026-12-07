// Higiene dos scripts de shell da raiz: shebang na primeira linha e sintaxe
// válida (uma edição por substituição já deixou o topo corrompido).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const scripts = readdirSync(dir).filter((name) => name.endsWith(".sh"));

describe("scripts/*.sh", () => {
  for (const name of scripts) {
    it(`${name}: shebang na primeira linha e bash -n limpo`, () => {
      const first = readFileSync(join(dir, name), "utf8").split("\n")[0];
      assert.match(first, /^#!\/usr\/bin\/env (ba)?sh$|^#!\/bin\/(ba)?sh$/);
      const r = spawnSync("bash", ["-n", join(dir, name)], { encoding: "utf8" });
      assert.equal(r.status, 0, r.stderr);
    });
  }
});
