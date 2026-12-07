// Commits recentes do pacote, para a recusa da retomada sem tag local: git real
// num diretório temporário, sem rede. Roda em container: `node --test`.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { recentPackageCommits } from "./release-publish.mjs";

const dir = mkdtempSync(join(tmpdir(), "release-git-"));
after(() => rmSync(dir, { recursive: true, force: true }));
const git = (...args) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], {
    cwd: dir,
    encoding: "utf8",
  }).trim();
const commit = (file, message) => {
  mkdirSync(join(dir, file, ".."), { recursive: true });
  writeFileSync(join(dir, file), `${message}\n`);
  git("add", "-A");
  git("commit", "-q", "-m", message);
};

git("init", "-q", "-b", "main");

describe("recentPackageCommits", () => {
  it("sem chore(release), lista os últimos commits que mexeram no pacote", () => {
    commit("packages/reactify/src/a.ts", "feat(reactify) a");
    commit("README.md", "docs: fora do pacote");
    const lines = recentPackageCommits(dir);
    assert.equal(lines.length, 1);
    assert.match(lines[0], /^[0-9a-f]{7,} feat\(reactify\) a$/);
  });

  it("lista só o que veio depois do último chore(release)", () => {
    commit("packages/reactify/package.json", "chore(release) @geminexus/reactify@0.1.0");
    commit("packages/reactify/src/b.ts", "fix(reactify) b");
    commit("packages/reactify/src/c.ts", "fix(reactify) c");
    const lines = recentPackageCommits(dir);
    assert.deepEqual(
      lines.map((line) => line.replace(/^\w+ /, "")),
      ["fix(reactify) c", "fix(reactify) b"],
    );
  });
});
