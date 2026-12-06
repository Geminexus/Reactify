import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { replaceGuide } from "./sync-agent-guide.mjs";

const script = fileURLToPath(new URL("./sync-agent-guide.mjs", import.meta.url));

const agents = [
  "# Guia",
  "",
  "Antes.",
  "",
  "<!-- guia-do-agente:inicio -->",
  "",
  "| `Button` | velho | `@geminexus/reactify` |",
  "",
  "<!-- guia-do-agente:fim -->",
  "",
  "Depois.",
  "",
].join("\n");

// O guia gerado (o `guia-do-agente.md` do build) e o AGENTS.md, em arquivos
// temporários; o script roda como no `build:e2e`.
function run(mode, guide, text = agents) {
  const dir = mkdtempSync(path.join(tmpdir(), "agent-guide-"));
  const guideFile = path.join(dir, "guia-do-agente.md");
  const agentsFile = path.join(dir, "AGENTS.md");
  writeFileSync(guideFile, guide);
  writeFileSync(agentsFile, text);
  const result = spawnSync(process.execPath, [script, mode, guideFile, agentsFile], {
    encoding: "utf8",
  });
  return { ...result, agents: readFileSync(agentsFile, "utf8") };
}

describe("sync-agent-guide", () => {
  it("--check reprova o trecho diferente do guia gerado, com o comando que corrige", () => {
    const result = run("--check", "| `Button` | novo | `@geminexus/reactify` |\n");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("guia do agente desatualizado: rode make docs:agent-guide");
    // A checagem não grava nada.
    expect(result.agents).toBe(agents);
  });

  it("--check passa quando o trecho é o guia gerado", () => {
    const result = run("--check", "| `Button` | velho | `@geminexus/reactify` |\n");
    expect(result.status).toBe(0);
  });

  it("--write troca só o trecho entre os marcadores", () => {
    const result = run("--write", "| `Chip` | novo | `@geminexus/reactify` |\n");
    expect(result.status).toBe(0);
    expect(result.agents).toBe(
      agents.replace(
        "| `Button` | velho | `@geminexus/reactify` |",
        "| `Chip` | novo | `@geminexus/reactify` |",
      ),
    );
  });

  it("o arquivo sem marcadores lança dizendo quais faltam", () => {
    expect(() => replaceGuide("# Guia\n", "x")).toThrow(
      /<!-- guia-do-agente:inicio -->.*<!-- guia-do-agente:fim -->/,
    );
    expect(() => replaceGuide("<!-- guia-do-agente:inicio -->\n", "x")).toThrow(
      /falta <!-- guia-do-agente:fim -->/,
    );
  });
});
