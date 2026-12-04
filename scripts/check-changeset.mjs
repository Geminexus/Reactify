// ─────────────────────────────────────────────────────────────
// check-changeset.mjs: branch que muda o pacote publicável leva changeset.
//
// Roda no `make gate:changeset`, parte do `make gate:full` (o `pre-push`).
// Sem CI ligada, é aqui que a regra vale: o `changeset-check.yml` só roda com
// `CI_ENABLED`.
//
// Diff da branch contra a base (`origin/main` se existir, senão `main`):
// mudou algo em `packages/reactify/` e não entrou um `.changeset/*.md` novo
// (o README da pasta não conta) → sai com 1. Na própria `main` ou numa branch
// `changeset-release/*` (o PR "Version Packages" consome os changesets) não
// há o que conferir.
// ─────────────────────────────────────────────────────────────
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const PACKAGE_DIR = "packages/reactify/";

/** O diff exige changeset: o pacote mudou e nenhum `.changeset/*.md` entrou. */
export function needsChangeset({ changed, added }) {
  const touchesPackage = changed.some((file) => file.startsWith(PACKAGE_DIR));
  const hasChangeset = added.some(
    (file) => /^\.changeset\/[^/]+\.md$/.test(file) && file !== ".changeset/README.md",
  );
  return touchesPackage && !hasChangeset;
}

/**
 * A base do diff: a `main` local quando ela contém a `origin/main` (commits
 * ainda sem push contam como base, não como mudança da branch); a
 * `origin/main` quando a local ficou para trás.
 */
export function diffBase({ hasOrigin, originBehindMain }) {
  return hasOrigin && !originBehindMain ? "origin/main" : "main";
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

// `git` que só responde sim ou não (sai com 0 ou 1).
function gitSucceeds(...args) {
  try {
    execFileSync("git", args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function lines(output) {
  return output === "" ? [] : output.split("\n");
}

// Lê o diff da branch. Falha de git (sem `main`, clone raso sem merge-base,
// worktree cujo `.git` aponta para fora do container) vira uma linha de
// orientação, não um stack trace.
function branchDiff() {
  try {
    const branch = git("rev-parse", "--abbrev-ref", "HEAD");
    if (branch === "main" || branch.startsWith("changeset-release/")) return { branch };

    const base = diffBase({
      hasOrigin: gitSucceeds("rev-parse", "--verify", "--quiet", "origin/main"),
      originBehindMain: gitSucceeds("merge-base", "--is-ancestor", "origin/main", "main"),
    });
    const range = `${base}...HEAD`;
    // `--no-renames`: um arquivo movido para fora do pacote ainda conta como
    // mudança nele (a origem aparece como removida).
    const changed = lines(git("diff", "--no-renames", "--name-only", range));
    const added = lines(
      git("diff", "--no-renames", "--name-only", "--diff-filter=A", range, "--", ".changeset"),
    );
    return { branch, changed, added };
  } catch (error) {
    const detail = String(error.stderr ?? error.message)
      .trim()
      .split("\n")[0];
    console.error(
      `gate:changeset: não deu para ler o diff da branch contra a main (${detail}). ` +
        "Rode num clone com a main local (não num git worktree) e com o histórico até o ponto da branch.",
    );
    process.exit(2);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { branch, changed, added } = branchDiff();
  if (!changed) {
    console.log(`gate:changeset: nada a conferir em ${branch}`);
    process.exit(0);
  }

  if (needsChangeset({ changed, added })) {
    console.error(
      "Mudança em packages/reactify sem changeset. Rode 'make release:changeset' e commite o .changeset/*.md.",
    );
    process.exit(1);
  }
  console.log("gate:changeset: ok");
}
