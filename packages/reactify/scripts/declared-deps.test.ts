import { globSync, readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { z } from "zod";

// Teste de fronteira: todo pacote que o `dist` importa (JS e `.d.ts`, inclusive
// o `import("x")` que o tsc escreve em tipo inferido) está em `dependencies` ou
// `peerDependencies`. Dependência só transitiva funciona no monorepo e quebra no
// consumidor com outro gerenciador ou `node_modules` isolado. Roda depois do
// build (`make test:exports`).

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const manifest = z
  .object({
    dependencies: z.record(z.string(), z.string()),
    peerDependencies: z.record(z.string(), z.string()),
  })
  .parse(JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8")));

const declared = new Set([
  ...Object.keys(manifest.dependencies),
  ...Object.keys(manifest.peerDependencies),
]);

// `from "x"`, `import "x"` e `import("x")`; o relativo e o `node:` ficam de fora.
// O `from` não pode vir de uma string (`"from" in value`), e especificador não
// tem espaço.
const SPECIFIER = /(?<!["'])(?:\bfrom|\bimport)\s*\(?\s*["']([^"'\s]+)["']/g;

// `@scope/nome/sub` → `@scope/nome`; `nome/sub` → `nome`.
function packageName(specifier: string): string {
  const parts = specifier.split("/");
  return parts.slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
}

function bareImports(): Map<string, Set<string>> {
  const byPackage = new Map<string, Set<string>>();
  for (const file of globSync("dist/**/*.{js,d.ts}", { cwd: packageDir })) {
    const source = readFileSync(path.join(packageDir, file), "utf8");
    for (const [, specifier] of source.matchAll(SPECIFIER)) {
      if (specifier.startsWith(".") || specifier.startsWith("node:")) continue;
      if (builtinModules.includes(specifier)) continue;
      const name = packageName(specifier);
      byPackage.set(name, (byPackage.get(name) ?? new Set()).add(file));
    }
  }
  return byPackage;
}

describe("dependências declaradas (dist)", () => {
  it("todo pacote importado pelo dist está em dependencies ou peerDependencies", () => {
    const imports = bareImports();
    expect(imports.size).toBeGreaterThan(0);
    const undeclared = [...imports]
      .filter(([name]) => !declared.has(name))
      .map(([name, files]) => `${name} (${[...files].sort().join(", ")})`);
    expect(undeclared).toEqual([]);
  });
});
