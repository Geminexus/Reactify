// A retomada marca a tag no commit da versão, não no HEAD (N1): git real num
// diretório temporário, sem rede. Roda em container: `node --test`.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { findVersionCommit } from "./release-publish.mjs";

const dir = mkdtempSync(join(tmpdir(), "release-git-"));
after(() => rmSync(dir, { recursive: true, force: true }));
const git = (...args) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], {
    cwd: dir,
    encoding: "utf8",
  }).trim();
const write = (file, content) => {
  mkdirSync(join(dir, file, ".."), { recursive: true });
  writeFileSync(join(dir, file), content);
};
const pkg = (version, extra = "") =>
  `{\n  "name": "@geminexus/reactify",\n  "version": "${version}"${extra}\n}\n`;
const commit = (message) => (
  git("add", "-A"),
  git("commit", "-q", "-m", message),
  git("rev-parse", "HEAD")
);

git("init", "-q", "-b", "main");
write("packages/reactify/package.json", pkg("0.0.9"));
commit("antes");
write("packages/reactify/package.json", pkg("0.1.0"));
const versionCommitHash = commit("chore(release) 0.1.0");

describe("findVersionCommit", () => {
  it("sem commit depois da versão, devolve o commit da versão e o pacote não mudou", () => {
    write("README.md", "só fora do pacote\n");
    commit("docs: fora do pacote");
    const found = findVersionCommit("0.1.0", dir);
    assert.equal(found.hash, versionCommitHash);
    assert.equal(found.subject, "chore(release) 0.1.0");
    assert.equal(found.changed, false);
  });

  it("commit sem bump que mexe no pacote depois da versão: o pacote mudou", () => {
    write("packages/reactify/src/a.ts", "export const a = 1;\n");
    commit("fix(reactify) algo sem changeset");
    const found = findVersionCommit("0.1.0", dir);
    assert.equal(found.hash, versionCommitHash);
    assert.equal(found.changed, true);
  });

  it("edição do package.json sem trocar a versão não vira o commit da versão", () => {
    write("packages/reactify/package.json", pkg("0.1.0", ',\n  "sideEffects": false'));
    commit("chore(reactify) campo novo");
    assert.equal(findVersionCommit("0.1.0", dir).hash, versionCommitHash);
  });

  it("versão que nunca esteve no package.json devolve null", () => {
    assert.equal(findVersionCommit("9.9.9", dir), null);
  });
});
