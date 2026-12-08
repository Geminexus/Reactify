// O `gate-mode.sh` com git real num diretório temporário: compara a árvore do
// commit com o selo do último `gate:full` verde. Roda em container: `node --test`.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "gate-mode.sh");
const dir = mkdtempSync(join(tmpdir(), "gate-mode-"));
after(() => rmSync(dir, { recursive: true, force: true }));
const stamp = join(dir, ".cache", "gate-ok");

const git = (...args) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], {
    cwd: dir,
    encoding: "utf8",
  }).trim();
const commit = (file, content) => {
  mkdirSync(join(dir, file, ".."), { recursive: true });
  writeFileSync(join(dir, file), `${content}\n`);
  git("add", "-A");
  git("commit", "-q", "-m", `muda ${file}`);
  return git("rev-parse", "HEAD");
};
const seal = (sha) => {
  mkdirSync(join(dir, ".cache"), { recursive: true });
  writeFileSync(stamp, `${git("rev-parse", `${sha}^{tree}`)}\n`);
};
const mode = (sha, env = {}) =>
  spawnSync("bash", [SCRIPT, sha], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, GATE_STAMP: stamp, ...env },
  }).stdout.trim();

git("init", "-q", "-b", "main");
writeFileSync(join(dir, ".gitignore"), ".cache/\n");
const base = commit("packages/reactify/src/a.ts", "export const a = 1;");

describe("gate-mode", () => {
  it("sem selo, gate completo", () => {
    assert.equal(mode(base), "full");
  });

  it("mesma árvore do selo, pula", () => {
    seal(base);
    assert.equal(mode(base), "skip");
  });

  it("só *.md de texto mudou desde o selo, gate leve", () => {
    seal(base);
    commit("docs/guia.md", "texto");
    const sha = commit(".changeset/x.md", "changeset");
    assert.equal(mode(sha), "light");
  });

  it("o guia do consumidor (parte gerada) pede o gate completo", () => {
    seal(base);
    const sha = commit("packages/reactify/AGENTS.md", "guia");
    assert.equal(mode(sha), "full");
  });

  it("código mudado pede o gate completo", () => {
    seal(base);
    commit("docs/outro.md", "texto");
    const sha = commit("packages/reactify/src/b.ts", "export const b = 2;");
    assert.equal(mode(sha), "full");
  });

  it("commit sem a árvore de nenhum selo conhecido pede o gate completo", () => {
    writeFileSync(stamp, "f".repeat(40));
    assert.equal(mode(git("rev-parse", "HEAD")), "full");
  });

  it("commit inexistente pede o gate completo", () => {
    seal(base);
    assert.equal(mode("a".repeat(40)), "full");
  });
});
