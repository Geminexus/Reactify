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

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function refExists(ref) {
  try {
    git("rev-parse", "--verify", "--quiet", ref);
    return true;
  } catch {
    return false;
  }
}

function lines(output) {
  return output === "" ? [] : output.split("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const branch = git("rev-parse", "--abbrev-ref", "HEAD");
  if (branch === "main" || branch.startsWith("changeset-release/")) {
    console.log(`gate:changeset: nada a conferir em ${branch}`);
    process.exit(0);
  }

  const base = refExists("origin/main") ? "origin/main" : "main";
  const range = `${base}...HEAD`;
  const changed = lines(git("diff", "--name-only", range));
  const added = lines(git("diff", "--name-only", "--diff-filter=A", range, "--", ".changeset"));

  if (needsChangeset({ changed, added })) {
    console.error(
      "Mudança em packages/reactify sem changeset. Rode 'make release:changeset' e commite o .changeset/*.md.",
    );
    process.exit(1);
  }
  console.log("gate:changeset: ok");
}
