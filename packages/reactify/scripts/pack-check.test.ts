import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { z } from "zod";

// Prova que o tarball leva só o que o consumidor usa. Roda depois do build
// (`make test:pack`), porque o `files` aponta para `dist`.

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const packSchema = z.object({ files: z.array(z.object({ path: z.string() })) });

// Caminhos que não podem ir ao tarball: fonte, source map, config e stories do
// Storybook, testes, exemplos e fixtures (e a pasta `test/` do kit).
const LEAK_PATTERN =
  /^src\/|\.map$|\.storybook|stories|\.test\.|-examples\.|\.fixtures?\.|(^|\/)test\//;

function packedFiles(): string[] {
  const output = execFileSync("pnpm", ["pack", "--dry-run", "--json"], {
    cwd: packageDir,
    encoding: "utf8",
  });
  return packSchema.parse(JSON.parse(output)).files.map((file) => file.path);
}

describe("pacote publicado (pnpm pack --dry-run)", () => {
  const files = packedFiles();

  it("não leva fonte, source map, stories, testes, exemplos nem fixtures", () => {
    const leaked = files.filter((file) => LEAK_PATTERN.test(file));
    expect(leaked).toEqual([]);
  });

  // Prova da regra: cada caminho de exemplo tem de ser barrado pela mesma
  // regex do teste acima; caminho que o consumidor usa passa.
  it.each([
    "dist/foo.test.js",
    "dist/x-examples.js",
    "dist/a.fixtures.js",
    "dist/test/setup.js",
    "dist/index.js.map",
    "src/index.ts",
  ])("barra %s", (file) => {
    expect(LEAK_PATTERN.test(file)).toBe(true);
  });

  it.each(["dist/index.js", "dist/styles/theme.css", "README.md", "package.json"])(
    "deixa passar %s",
    (file) => {
      expect(LEAK_PATTERN.test(file)).toBe(false);
    },
  );

  it("não leva CSS pré-compilado de utilitários", () => {
    expect(files).not.toContain("dist/styles.css");
  });

  it("leva o dist, o README, o AGENTS, a licença e o changelog", () => {
    expect(files).toEqual(
      expect.arrayContaining([
        "package.json",
        "README.md",
        "AGENTS.md",
        "LICENSE",
        "CHANGELOG.md",
        "dist/index.js",
        "dist/index.d.ts",
        "dist/styles/theme.css",
        "dist/kit-init.js",
      ]),
    );
  });
});
