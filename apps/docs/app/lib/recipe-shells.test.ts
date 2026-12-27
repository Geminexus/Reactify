import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Cada exemplo só importa da própria pasta, então a casca das Receitas
// (`loja.tsx`) é copiada em cada `examples/receita-*` que desenha a loja. As cópias têm de ficar
// iguais: uma receita com a casca diferente das outras ensinaria duas.
const examplesDir = path.resolve(import.meta.dirname, "../../examples");

describe("casca das Receitas", () => {
  it("o `loja.tsx` é a mesma cópia em todas as pastas `receita-*`", () => {
    // A página de apresentação não tem a casca da loja (é uma landing, sem
    // `AppShell`): a regra vale para as receitas que a copiam.
    const folders = readdirSync(examplesDir).filter(
      (name) => name.startsWith("receita-") && existsSync(path.join(examplesDir, name, "loja.tsx")),
    );
    expect(folders.length).toBeGreaterThanOrEqual(5);
    const [first, ...rest] = folders;
    const reference = readFileSync(path.join(examplesDir, first, "loja.tsx"), "utf8");
    for (const folder of rest) {
      const copy = readFileSync(path.join(examplesDir, folder, "loja.tsx"), "utf8");
      expect(copy, `examples/${folder}/loja.tsx difere de examples/${first}/loja.tsx`).toBe(
        reference,
      );
    }
  });
});
