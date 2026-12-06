// O guia do agente gerado pelo site (`guia-do-agente.md` do build) no
// `AGENTS.md` do pacote, entre os marcadores. `--write <guia>` troca o
// trecho (o `make docs:agent-guide`); `--check <guia>` só confere e sai com
// erro quando o trecho difere (o fim do `build:e2e`, dentro do
// `make test:docs`). Um terceiro argumento troca o `AGENTS.md` (os testes).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const START = "<!-- guia-do-agente:inicio -->";
export const END = "<!-- guia-do-agente:fim -->";

const DEFAULT_AGENTS = fileURLToPath(
  new URL("../../../packages/reactify/AGENTS.md", import.meta.url),
);

/**
 * O texto com o guia no lugar do trecho entre os marcadores (linha em branco
 * em volta, o formato que o prettier dá ao Markdown). Lança dizendo quais
 * marcadores faltam.
 */
export function replaceGuide(text, guide) {
  const start = text.indexOf(START);
  const end = start === -1 ? text.indexOf(END) : text.indexOf(END, start);
  const missing = [start === -1 && START, end === -1 && END].filter(Boolean);
  if (missing.length > 0) {
    throw new Error(
      `guia do agente: falta ${missing.join(" e ")} no AGENTS.md (o guia gerado fica entre ${START} e ${END}).`,
    );
  }
  return `${text.slice(0, start + START.length)}\n\n${guide.trim()}\n\n${text.slice(end)}`;
}

function main() {
  const [mode, guideFile, agentsFile = DEFAULT_AGENTS] = process.argv.slice(2);
  if ((mode !== "--write" && mode !== "--check") || !guideFile) {
    console.error("uso: node scripts/sync-agent-guide.mjs --write|--check <guia-do-agente.md>");
    process.exit(2);
  }
  const text = readFileSync(agentsFile, "utf8");
  const next = replaceGuide(text, readFileSync(guideFile, "utf8"));
  if (mode === "--write") {
    if (next !== text) writeFileSync(agentsFile, next);
    console.log(`guia do agente: ${next === text ? "já em dia" : "gravado"} em ${agentsFile}`);
    return;
  }
  if (next !== text) {
    console.error("guia do agente desatualizado: rode make docs:agent-guide");
    process.exit(1);
  }
  console.log("guia do agente: em dia");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
