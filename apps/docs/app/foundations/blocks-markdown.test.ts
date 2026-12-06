import { readFileSync } from "node:fs";
import path from "node:path";

import { kitIconNames } from "@geminexus/reactify/lib/icons";
import { describe, expect, it } from "vitest";

import { ptBR } from "../i18n/pt-BR";
import { cssVar, foundationBlocksMarkdown } from "./blocks-markdown";

// Lido do disco: no vitest, o `?raw` de um `.css` chega vazio (a suíte não processa CSS).
const tokensCss = readFileSync(
  path.resolve(import.meta.dirname, "../../../../packages/reactify/src/foundations/tokens.css"),
  "utf8",
);

describe("Markdown dos blocos vivos", () => {
  it("cssVar lê a primeira declaração, não a do movimento reduzido", () => {
    const css = ":root { --duration-fast: 150ms; } @media x { :root { --duration-fast: 0ms; } }";
    expect(cssVar(css, "duration-fast")).toBe("150ms");
    expect(cssVar(css, "duration-slow")).toBeUndefined();
  });

  it("leva ao .md os valores do tokens.css e os papéis dos ícones", () => {
    const blocks = foundationBlocksMarkdown(tokensCss, ptBR);
    expect(blocks.MotionTokens).toContain(
      `| \`--duration-fast\` | \`${cssVar(tokensCss, "duration-fast")}\` |`,
    );
    expect(blocks.MotionTokens).not.toContain("`0ms`");
    expect(blocks.TypeScale).toContain("`text-display`");
    expect(blocks.SpaceScale).toContain("| `md` | × 4 | 16 |");
    expect(blocks.RadiusScale).toContain("`rounded-xl`");
    for (const key of kitIconNames) expect(blocks.IconRoles).toContain(`\`${key}\``);
    expect(blocks.IconCatalog).toContain("`Trash2Icon`: excluir");
    // Nenhum token citado ficou sem valor no CSS.
    expect(Object.values(blocks).join("\n")).not.toContain("`—`");
  });
});
