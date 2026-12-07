// Funções puras do sync da cópia do shadcn (`primitives-lib.mjs`), sem rede.
// Roda com o test runner do Node, em container:
// `node --test scripts/primitives-lib.test.mjs` (ou `make test:scripts`).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  classifyChange,
  hashContent,
  parseDryRunView,
  rewriteImports,
  scratchProject,
} from "./primitives-lib.mjs";

/** Uma saída de `shadcn add --dry-run --view` com um arquivo só. */
function view(path, declared, lines) {
  return [
    "┌ shadcn add x (dry run)",
    "│",
    `├ ${path} (create) ${declared} lines`,
    "│ ┌──────",
    ...lines.map((line) => `│ │ ${line}`),
    "│ └──────",
    "│",
    "└ Run without --dry-run to apply.",
  ].join("\n");
}

describe("parseDryRunView", () => {
  it("extrai caminho e conteúdo de cada bloco", () => {
    const out = view("src/components/ui/kbd.tsx", 2, ['import x from "y"', ""]);
    assert.deepEqual(parseDryRunView(out), [
      { path: "src/components/ui/kbd.tsx", content: 'import x from "y"\n\n' },
    ]);
  });

  it("aceita a linha vazia sem o espaço final do prefixo", () => {
    const out = view("src/components/ui/kbd.tsx", 2, ["a", ""]).replace("│ │ \n", "│ │\n");
    assert.deepEqual(parseDryRunView(out), [
      { path: "src/components/ui/kbd.tsx", content: "a\n\n" },
    ]);
  });

  it("lê mais de um bloco", () => {
    const out = [
      view("src/components/ui/a.tsx", 1, ["a"]),
      view("src/components/ui/b.tsx", 1, ["b"]),
    ].join("\n");
    assert.deepEqual(
      parseDryRunView(out).map((file) => file.path),
      ["src/components/ui/a.tsx", "src/components/ui/b.tsx"],
    );
  });

  it("lança erro quando o bloco tem menos linhas que o cabeçalho", () => {
    const truncated = view("src/components/ui/kbd.tsx", 3, ["a", "b"]);
    assert.throws(() => parseDryRunView(truncated), /esperava 3 linhas/);
  });

  it("lança erro quando não acha bloco nenhum", () => {
    assert.throws(() => parseDryRunView("└ nada"), /sem arquivo na saída/);
  });
});

describe("rewriteImports", () => {
  it('troca o cn do pacote "cn" pelo do kit', () => {
    assert.match(rewriteImports('import { cn } from "cn"\n', "kbd"), /from "\.\.\/\.\.\/lib\/utils"/);
  });

  it("aponta outro primitivo para a nossa camada", () => {
    assert.match(
      rewriteImports('import { Separator } from "@/components/ui/separator"\n', "button-group"),
      /from "\.\.\/\.\.\/primitives\/separator"/,
    );
  });

  it("mantém pacote npm", () => {
    const src = 'import { Toggle } from "@base-ui/react/toggle"\n';
    assert.equal(rewriteImports(src, "toggle"), src);
  });

  it("lança erro com alias sem mapa, citando o item e o import", () => {
    assert.throws(
      () => rewriteImports('import { useIsMobile } from "@/hooks/use-mobile"\n', "sidebar"),
      /import sem mapa em sidebar: @\/hooks\/use-mobile/,
    );
  });
});

describe("hashContent", () => {
  it("dá sha256 em hex com prefixo", () => {
    assert.equal(
      hashContent("abc"),
      "sha256-ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});

describe("classifyChange", () => {
  it("igual é none", () => assert.equal(classifyChange("a\n", "a\n"), "none"));

  it("linha de string de classe mudada é visual", () => {
    assert.equal(
      classifyChange('  "h-9 rounded-md px-2",\n', '  "h-9 rounded-lg px-2",\n'),
      "visual",
    );
  });

  it("className mudado é visual", () => {
    assert.equal(classifyChange('<div className="a" />\n', '<div className="b" />\n'), "visual");
  });

  it("classe com variante entre colchetes é visual", () => {
    assert.equal(classifyChange('  "data-[open]:flex",\n', '  "data-[open]:grid",\n'), "visual");
  });

  it("lógica sem classe é structure", () => {
    assert.equal(classifyChange("const open = false\n", "const open = true\n"), "structure");
  });

  it("linha só movida de lugar é none", () => {
    assert.equal(classifyChange("a\nb\n", "b\na\n"), "none");
  });
});

describe("scratchProject", () => {
  it("leva style, iconLibrary e baseColor do components.json do pacote, com aliases que resolvem", () => {
    const files = scratchProject({
      style: "base-vega",
      iconLibrary: "lucide",
      tailwind: { baseColor: "neutral" },
      aliases: { lib: "@geminexus/reactify/lib" },
    });
    const config = JSON.parse(files["components.json"]);
    assert.equal(config.style, "base-vega");
    assert.equal(config.iconLibrary, "lucide");
    assert.equal(config.tailwind.baseColor, "neutral");
    assert.equal(config.rsc, false);
    assert.equal(config.tsx, true);
    assert.deepEqual(config.aliases, {
      components: "@/components",
      utils: "@/lib/utils",
      ui: "@/components/ui",
      lib: "@/lib",
      hooks: "@/hooks",
    });
    assert.deepEqual(JSON.parse(files["tsconfig.json"]).compilerOptions.paths, {
      "@/*": ["./src/*"],
    });
    assert.ok(files["package.json"]);
    assert.equal(files[config.tailwind.css], '@import "tailwindcss";\n');
  });
});
