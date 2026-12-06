// Story com `play` removida tem que dizer qual teste cobre o mesmo
// comportamento: a mensagem do commit que a remove cita um arquivo de teste
// (`*.test.ts`, `*.test.tsx`, `*.test.mjs`). Sem isso, a única prova de um
// comportamento some sem ninguém ver (a 9a quase perdeu uma).
//
// Roda pelo `make gate:plays` (e dentro do `make gate:full`), sobre os commits
// de REF..HEAD (REF padrão: origin/main).
import { execFileSync } from "node:child_process";

/** Quantos `play:` o diff de stories tira e põe. */
export function playBalance(diff) {
  let removed = 0;
  let added = 0;
  for (const line of diff.split("\n")) {
    if (/^-\s*play:/.test(line)) removed += 1;
    else if (/^\+\s*play:/.test(line)) added += 1;
  }
  return { removed, added };
}

/** A mensagem cita um arquivo de teste? */
export function citesTest(message) {
  return /[\w./-]+\.test\.(ts|tsx|mjs|js)\b/.test(message);
}

/**
 * Os commits que tiram `play` sem citar o teste que cobre: `{ sha, subject,
 * removed }` de cada um. `commits` traz `sha`, `message` e o `diff` das
 * stories, do mais antigo ao mais novo. Vale citar no próprio commit ou num
 * posterior que traga o hash curto dele.
 */
export function uncoveredPlayRemovals(commits) {
  return commits.flatMap(({ sha, message, diff }, index) => {
    const { removed, added } = playBalance(diff);
    if (removed <= added || citesTest(message)) return [];
    // Ou um commit depois dele cita o hash curto e o teste (`Cobre abc1234: lib/x.test.ts`).
    const short = sha.slice(0, 7);
    const later = commits.slice(index + 1);
    if (later.some((next) => next.message.includes(short) && citesTest(next.message))) return [];
    return [{ sha, subject: message.split("\n")[0], removed: removed - added }];
  });
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

function main() {
  const ref = process.argv[2] || "origin/main";
  const shas = git("rev-list", "--reverse", `${ref}..HEAD`).split("\n").filter(Boolean);
  const commits = shas.map((sha) => ({
    sha,
    message: git("log", "-1", "--format=%B", sha),
    diff: git("show", "--format=", "--unified=0", sha, "--", "*.stories.tsx"),
  }));
  const problems = uncoveredPlayRemovals(commits);
  if (problems.length > 0) {
    console.error(
      "gate:plays: commit tira story com `play` sem citar o teste que cobre o mesmo comportamento:",
    );
    for (const { sha, subject, removed } of problems) {
      console.error(`- ${sha.slice(0, 7)} ${subject} (${removed} play a menos)`);
    }
    console.error(
      'Cite o teste que cobre cada um num commit novo (`git commit --allow-empty -m "test(storybook) cobertura das stories removidas" -m "Cobre <hash>: lib/masks.test.ts"`) ou no próprio commit, se for o último (`--amend`); sem teste que cubra, a story fica.',
    );
    process.exit(1);
  }
  console.log(`gate:plays: ok (${commits.length} commit(s) desde ${ref})`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
