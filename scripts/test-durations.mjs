// ─────────────────────────────────────────────────────────────
// test-durations.mjs: os arquivos de teste unitário mais lentos.
//
// Roda no `make test-durations` (alvo interno), depois de o Vitest gravar o
// reporter JSON em `.cache/vitest-unit.json`. Imprime `<ms>\t<arquivo>`, do
// mais lento para o mais rápido, para achar o teste fora da curva.
//
// Uso: node scripts/test-durations.mjs <relatório.json> [quantidade=15]
// ─────────────────────────────────────────────────────────────
import { readFileSync } from "node:fs";

const [file, limitArg] = process.argv.slice(2);
if (!file) {
  console.error("uso: node scripts/test-durations.mjs <relatório.json> [quantidade]");
  process.exit(1);
}

const limit = Number(limitArg ?? 15);
const report = JSON.parse(readFileSync(file, "utf8"));
const rows = report.testResults
  .map((result) => ({
    ms: Math.round(result.endTime - result.startTime),
    name: result.name.replace(/^\/repo\//, ""),
  }))
  .sort((a, b) => b.ms - a.ms)
  .slice(0, limit);

for (const row of rows) console.log(`${row.ms}\t${row.name}`);
