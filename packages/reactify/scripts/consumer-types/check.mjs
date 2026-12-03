// Compila o consumidor mínimo contra o `dist` com `moduleResolution`
// `nodenext` e `bundler`, sem `skipLibCheck` (`make test:types-consumer`).
//
// Sem `skipLibCheck`, o tsc também checa os tipos de terceiros. O erro
// conhecido do `framer-motion` fica numa lista fechada (`classify.mjs`), com
// arquivo, posição, código e mensagem exatos. Qualquer outro erro falha, e a
// entrada da lista que não casar nada também falha.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { classifyTscOutput } from "./classify.mjs";

const consumerDir = import.meta.dirname;
const repoRoot = path.resolve(consumerDir, "../../../..");

let failed = false;
for (const mode of ["nodenext", "bundler"]) {
  const result = spawnSync(
    "tsc",
    ["-p", path.join(consumerDir, `tsconfig.${mode}.json`), "--pretty", "false"],
    { encoding: "utf8" },
  );
  if (result.error) throw result.error;
  const { ok, problems } = classifyTscOutput({
    output: `${result.stdout}${result.stderr}`,
    status: result.status,
    cwd: process.cwd(),
    repoRoot,
  });
  if (ok) {
    console.log(`[${mode}] ok (só os erros da lista fechada de terceiros)`);
  } else {
    failed = true;
    console.error(`[${mode}] falhou:\n${problems.join("\n")}`);
  }
}
process.exit(failed ? 1 : 0);
