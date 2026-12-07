// A tag local como registro do commit publicado: `release-tag.sh` com git real
// (origin bare) num diretório temporário. Roda em container: `node --test`.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "release-tag.sh");
const TAG = "@geminexus/reactify@0.1.0";
const root = mkdtempSync(join(tmpdir(), "release-tag-"));
const work = join(root, "work");
const origin = join(root, "origin.git");
after(() => rmSync(root, { recursive: true, force: true }));

const git = (...args) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], {
    cwd: work,
    encoding: "utf8",
  }).trim();
const tagScript = (...args) =>
  spawnSync("bash", [SCRIPT, ...args], {
    cwd: work,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_COMMITTER_NAME: "t",
      GIT_COMMITTER_EMAIL: "t@t",
      GIT_AUTHOR_NAME: "t",
      GIT_AUTHOR_EMAIL: "t@t",
    },
  });
const signal = (word) => {
  mkdirSync(join(work, ".cache"), { recursive: true });
  writeFileSync(join(work, ".cache/release-signal"), `${word}\n`);
};
const localTag = () =>
  spawnSync("git", ["rev-parse", "-q", "--verify", `refs/tags/${TAG}`], { cwd: work }).status === 0;
const originTag = () => git("ls-remote", "--tags", "origin", `refs/tags/${TAG}`) !== "";

beforeEach(() => {
  rmSync(root, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  execFileSync("git", ["init", "-q", "--bare", origin]);
  git("init", "-q", "-b", "main");
  git("remote", "add", "origin", origin);
  writeFileSync(join(work, "a"), "1\n");
  git("add", "-A");
  git("commit", "-q", "-m", "um");
});

describe("release-tag.sh prepare", () => {
  it("cria a tag anotada no HEAD e avisa que criou", () => {
    const r = tagScript("prepare", TAG);
    assert.equal(r.status, 0);
    assert.equal(r.stdout.trim(), "1");
    assert.equal(git("rev-list", "-n1", `refs/tags/${TAG}`), git("rev-parse", "HEAD"));
    assert.equal(git("cat-file", "-t", `refs/tags/${TAG}`), "tag");
  });

  it("tag local que já existe fica como está (created=0), mesmo noutro commit", () => {
    git("tag", "-a", TAG, "-m", TAG);
    writeFileSync(join(work, "a"), "2\n");
    git("commit", "-q", "-am", "dois");
    const r = tagScript("prepare", TAG);
    assert.equal(r.stdout.trim(), "0");
    assert.notEqual(git("rev-list", "-n1", `refs/tags/${TAG}`), git("rev-parse", "HEAD"));
  });
});

describe("release-tag.sh finish", () => {
  it("publish que não aconteceu: a tag local criada nesta rodada some", () => {
    tagScript("prepare", TAG);
    const r = tagScript("finish", TAG, "1", "1");
    assert.equal(r.status, 1);
    assert.equal(localTag(), false);
    assert.equal(originTag(), false);
  });

  it("recusa ou confirmação negada (saída 2, sem sinal) também apaga a tag criada", () => {
    tagScript("prepare", TAG);
    tagScript("finish", TAG, "1", "2");
    assert.equal(localTag(), false);
  });

  it("publicou (sinal published, saída 0): a tag fica e vai ao origin", () => {
    tagScript("prepare", TAG);
    signal("published");
    const r = tagScript("finish", TAG, "1", "0");
    assert.equal(r.status, 0);
    assert.equal(localTag(), true);
    assert.equal(originTag(), true);
  });

  it("retomada com tag local: só o push, no commit que a tag já marca", () => {
    git("tag", "-a", TAG, "-m", TAG);
    const marked = git("rev-parse", "HEAD");
    writeFileSync(join(work, "a"), "2\n");
    git("commit", "-q", "-am", "dois");
    signal("tag-only");
    const r = tagScript("finish", TAG, "0", "0");
    assert.equal(r.status, 0);
    assert.match(
      git("ls-remote", "--tags", "origin", `refs/tags/${TAG}^{}`),
      new RegExp(`^${marked}`),
    );
  });

  it("publish incerto (sinal publishing, saída 1): a tag fica, sem push, e diz como retomar", () => {
    tagScript("prepare", TAG);
    signal("publishing");
    const r = tagScript("finish", TAG, "1", "1");
    assert.equal(r.status, 1);
    assert.equal(localTag(), true);
    assert.equal(originTag(), false);
    assert.match(r.stderr, /make release:publish/);
  });

  it("publicou (sinal published) mas a saída não é 0: a tag fica, sem push", () => {
    tagScript("prepare", TAG);
    signal("published");
    const r = tagScript("finish", TAG, "1", "1");
    assert.equal(r.status, 1);
    assert.equal(localTag(), true);
    assert.equal(originTag(), false);
    assert.match(r.stderr, /npm view/);
  });

  it("sinal vazio (gravação truncada): a tag fica e manda conferir o npm view", () => {
    tagScript("prepare", TAG);
    signal("");
    const r = tagScript("finish", TAG, "1", "1");
    assert.equal(r.status, 1);
    assert.equal(localTag(), true);
    assert.match(r.stderr, /npm view/);
  });

  it("sinal desconhecido: a tag fica", () => {
    tagScript("prepare", TAG);
    signal("lixo");
    tagScript("finish", TAG, "1", "1");
    assert.equal(localTag(), true);
  });

  it("sinal none apaga a tag criada e repassa a saída", () => {
    tagScript("prepare", TAG);
    signal("none");
    const r = tagScript("finish", TAG, "1", "1");
    assert.equal(r.status, 1);
    assert.equal(localTag(), false);
  });

  it("nada a fazer (saída 3) com tag criada agora: apaga e sai 0", () => {
    tagScript("prepare", TAG);
    const r = tagScript("finish", TAG, "1", "3");
    assert.equal(r.status, 0);
    assert.equal(localTag(), false);
  });
});
