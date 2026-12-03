// Classifica a saída do `tsc --pretty false` do consumidor de tipos contra a
// lista fechada de erros conhecidos de terceiros. Função pura: `check.mjs` a
// usa com a saída real e `classify.test.mjs` com saídas simuladas.
import path from "node:path";

// `MotionStyle` estende dois tipos com `pathLength` diferentes no
// `@types/react` atual: erro do próprio `framer-motion` (via `motion`), igual em
// qualquer app. Arquivo relativo à raiz do repo, posição e mensagem exatas.
export const KNOWN_THIRD_PARTY = [
  {
    file: "node_modules/framer-motion/dist/index.d.ts",
    line: 165,
    column: 11,
    code: "TS2320",
    message:
      'Interface \'MotionStyle\' cannot simultaneously extend types \'MakeMotionHelper<Omit<CSSProperties, "x" | "y" | "perspective" | "rotate" | "scale" | "z">>\' and \'MakeMotionHelper<SVGPathProperties>\'.',
  },
];

const FILE_ERROR = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/;
const ANY_ERROR = /\berror TS\d+:/;

/**
 * @param {{ output: string, status: number | null, cwd: string, repoRoot: string, known?: typeof KNOWN_THIRD_PARTY }} input
 * @returns {{ ok: boolean, problems: string[] }}
 */
export function classifyTscOutput({ output, status, cwd, repoRoot, known = KNOWN_THIRD_PARTY }) {
  const lines = output.split("\n");
  const errorLines = lines.filter((line) => ANY_ERROR.test(line));
  const uses = known.map(() => 0);
  const unexpected = [];

  for (const line of errorLines) {
    const match = FILE_ERROR.exec(line);
    const index = match
      ? known.findIndex(
          (entry) =>
            path.resolve(cwd, match[1]) === path.resolve(repoRoot, entry.file) &&
            Number(match[2]) === entry.line &&
            Number(match[3]) === entry.column &&
            match[4] === entry.code &&
            match[5] === entry.message,
        )
      : -1;
    if (index === -1) unexpected.push(line);
    else uses[index] += 1;
  }

  const matched = uses.reduce((total, count) => total + count, 0);
  const problems = [];
  // Inclui o erro global sem arquivo (`error TS5xxx`), que nunca casa a lista.
  // Vale com qualquer status: linha "error TS" não casada falha mesmo com 0.
  if (errorLines.length > matched) {
    problems.push(
      `tsc tem ${errorLines.length} erro(s) e só ${matched} casam a lista:\n${unexpected.join("\n")}`,
    );
  }
  if (status !== 0 && errorLines.length === 0) {
    problems.push(`tsc saiu com status ${status} sem nenhuma linha "error TS"`);
  }
  known.forEach((entry, index) => {
    if (uses[index] === 0) {
      problems.push(`exceção não usada: remova ${entry.code} em ${entry.file} da lista`);
    }
  });
  return { ok: problems.length === 0, problems };
}
