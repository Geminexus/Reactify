import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { z } from "zod";

// Prova que o tarball leva só o que o consumidor usa. Roda depois do build
// (`make test:pack`), porque o `files` aponta para `dist`.

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const packSchema = z.object({ files: z.array(z.object({ path: z.string() })) });

function packedFiles(): string[] {
  const output = execFileSync("pnpm", ["pack", "--dry-run", "--json"], {
    cwd: packageDir,
    encoding: "utf8",
  });
  return packSchema.parse(JSON.parse(output)).files.map((file) => file.path);
}

describe("pacote publicado (pnpm pack --dry-run)", () => {
  const files = packedFiles();

  it("não leva fonte, source map, config do Storybook nem stories", () => {
    const leaked = files.filter((file) => /^src\/|\.map$|\.storybook|stories/.test(file));
    expect(leaked).toEqual([]);
  });

  it("não leva CSS pré-compilado de utilitários", () => {
    expect(files).not.toContain("dist/styles.css");
  });

  it("leva o dist, o README e o AGENTS", () => {
    // LICENSE e CHANGELOG.md ainda não existem no pacote. Quando entrarem,
    // passam a ser exigidos aqui também.
    expect(files).toEqual(
      expect.arrayContaining([
        "package.json",
        "README.md",
        "AGENTS.md",
        "dist/index.js",
        "dist/index.d.ts",
        "dist/styles/theme.css",
      ]),
    );
  });
});
