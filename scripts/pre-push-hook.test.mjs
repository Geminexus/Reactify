// O hook pre-push com um `make` falso no PATH: o gate completo roda ou é
// pulado conforme as refs do push (entregues no stdin, como o git faz).
// Roda com o test runner do Node, em container.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const HOOK = join(dirname(fileURLToPath(import.meta.url)), "..", ".githooks", "pre-push");
const bin = mkdtempSync(join(tmpdir(), "pre-push-"));
writeFileSync(join(bin, "make"), '#!/usr/bin/env bash\necho "make $*"\n');
chmodSync(join(bin, "make"), 0o755);
after(() => rmSync(bin, { recursive: true, force: true }));

const sha = "a".repeat(40);
const line = (remote, local = sha) => `${remote} ${local} ${remote} ${"0".repeat(40)}\n`;
// Sem selo nem pulo do ambiente de quem roda: cada teste dá o seu.
const env = (extra = {}) => {
  const { GATE_SKIP: _skip, ...rest } = process.env;
  return { ...rest, GATE_STAMP: join(bin, "sem-selo"), PATH: `${bin}:${process.env.PATH}`, ...extra };
};
const push = (...remotes) =>
  spawnSync("bash", [HOOK], { input: remotes.map((r) => line(r)).join(""), encoding: "utf8", env: env() });
const ranGate = (r) => r.stdout.includes("make gate:full");

describe("pre-push", () => {
  it("push de código roda o gate", () => {
    assert.ok(ranGate(push("refs/heads/main")));
  });

  it("push só de tags pula o gate", () => {
    const r = push("refs/tags/@geminexus/reactify@0.1.0");
    assert.equal(r.status, 0);
    assert.ok(!ranGate(r));
    assert.match(r.stdout, /sem o gate/);
  });

  it("push só da gh-pages pula o gate", () => {
    assert.ok(!ranGate(push("refs/heads/gh-pages")));
  });

  it("tags e gh-pages juntas pulam o gate", () => {
    assert.ok(!ranGate(push("refs/heads/gh-pages", "refs/tags/v1")));
  });

  it("qualquer mistura com branch de código roda o gate", () => {
    assert.ok(ranGate(push("refs/heads/main", "refs/tags/v1")));
    assert.ok(ranGate(push("refs/tags/v1", "refs/heads/feature")));
    assert.ok(ranGate(push("refs/heads/gh-pages", "refs/heads/main")));
  });

  it("push que só apaga branches pula o gate", () => {
    // Na exclusão o git manda `(delete)` como ref local e o sha local zerado.
    const zero = "0".repeat(40);
    const del = (remote) => `(delete) ${zero} ${remote} ${sha}\n`;
    const r = spawnSync("bash", [HOOK], {
      input: del("refs/heads/feat/a") + del("refs/heads/fix/b"),
      encoding: "utf8",
      env: env(),
    });
    assert.equal(r.status, 0);
    assert.ok(!ranGate(r));
  });

  it("exclusão junto com push de código roda o gate", () => {
    const zero = "0".repeat(40);
    const r = spawnSync("bash", [HOOK], {
      input: `(delete) ${zero} refs/heads/feat/a ${sha}\n` + line("refs/heads/main"),
      encoding: "utf8",
      env: env(),
    });
    assert.ok(ranGate(r));
  });

  it("sem refs no stdin roda o gate", () => {
    assert.ok(ranGate(push()));
  });

  it("GATE_SKIP pula o gate e mostra o motivo", () => {
    const r = spawnSync("bash", [HOOK], {
      input: line("refs/heads/main"),
      encoding: "utf8",
      env: env({ GATE_SKIP: "gate verde agora" }),
    });
    assert.equal(r.status, 0);
    assert.ok(!ranGate(r));
    assert.match(r.stdout, /GATE_SKIP\): gate verde agora/);
  });

  describe("com o selo do último gate:full", () => {
    const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const tree = execFileSync("git", ["rev-parse", "HEAD^{tree}"], { encoding: "utf8" }).trim();
    const stamp = join(bin, "gate-ok");
    const run = (local) =>
      spawnSync("bash", [HOOK], {
        input: line("refs/heads/feat/x", local),
        encoding: "utf8",
        env: env({ GATE_STAMP: stamp }),
      });

    it("mesma árvore do selo não roda o gate", () => {
      writeFileSync(stamp, `${tree}\n`);
      const r = run(head);
      assert.equal(r.status, 0);
      assert.ok(!ranGate(r));
      assert.match(r.stdout, /já passou nesta árvore/);
    });

    it("árvore diferente do selo roda o gate completo", () => {
      writeFileSync(stamp, "f".repeat(40));
      assert.ok(ranGate(run(head)));
    });
  });
});
