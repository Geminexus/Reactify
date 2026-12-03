// Compila o consumidor mínimo contra o `dist` com `moduleResolution`
// `nodenext` e `bundler`, sem `skipLibCheck` (`make test:types-consumer`).
//
// Sem `skipLibCheck`, o tsc também checa os tipos de terceiros. Um erro
// conhecido do `framer-motion` (via `motion`), que não é do kit, fica numa
// lista fechada: qualquer outro erro, do `dist`, do consumidor ou de terceiro
// novo, falha.
import { spawnSync } from "node:child_process";
import path from "node:path";

const consumerDir = import.meta.dirname;

// `MotionStyle` estende dois tipos com `pathLength` diferentes no
// `@types/react` atual: erro do próprio `framer-motion`, igual em qualquer app.
const KNOWN_THIRD_PARTY = [{ file: "node_modules/framer-motion/dist/index.d.ts", code: "TS2320" }];

const ERROR_LINE = /^(.+?)\(\d+,\d+\): error (TS\d+):/;

function isKnown(file, code) {
  return KNOWN_THIRD_PARTY.some((known) => file.endsWith(known.file) && code === known.code);
}

let failed = false;
for (const mode of ["nodenext", "bundler"]) {
  const result = spawnSync(
    "tsc",
    ["-p", path.join(consumerDir, `tsconfig.${mode}.json`), "--pretty", "false"],
    { encoding: "utf8" },
  );
  if (result.error) throw result.error;
  const errors = result.stdout
    .split("\n")
    .map((line) => ERROR_LINE.exec(line))
    .filter((match) => match !== null);
  const unexpected = errors.filter(([, file, code]) => !isKnown(file, code));
  if (unexpected.length > 0 || (result.status !== 0 && errors.length === 0)) {
    failed = true;
    console.error(`[${mode}] falhou:\n${result.stdout}${result.stderr}`);
  } else {
    console.log(`[${mode}] ok (${errors.length} erro(s) conhecido(s) de terceiro ignorado(s))`);
  }
}
process.exit(failed ? 1 : 0);
