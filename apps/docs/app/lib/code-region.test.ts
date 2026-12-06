import { describe, expect, it } from "vitest";
import {
  fillCodeRegions,
  parseRegionMeta,
  regionBalance,
  regionFilesOf,
  regionOf,
  stripRegionMarkers,
} from "./code-region";

const tela = [
  "export function Tela() {",
  "  // #region cancelar",
  "  const cancellable = toCancel.filter(canCancel);",
  "  // #region confirmar",
  "  confirm(count(cancellable));",
  "  // #endregion",
  "  // #endregion",
  "  return (",
  "    <Page>",
  "      {/* #region acoes */}",
  "      <Button>Cancelar</Button>",
  "      {/* #endregion */}",
  "    </Page>",
  "  );",
  "}",
].join("\n");

describe("parseRegionMeta", () => {
  it("lê o caminho dentro de examples/ e a região", () => {
    expect(parseRegionMeta("file=examples/receita/tela.example.tsx#cancelar")).toEqual({
      path: "receita/tela.example.tsx",
      region: "cancelar",
    });
  });

  it("cerca sem file= não pede região", () => {
    expect(parseRegionMeta(undefined)).toBeUndefined();
    expect(parseRegionMeta("title=x")).toBeUndefined();
  });

  it("lança com caminho fora de examples/ ou sem região", () => {
    expect(() => parseRegionMeta("file=app/x.ts#a")).toThrow(/examples\/<pasta>/);
    expect(() => parseRegionMeta("file=examples/x/y.tsx")).toThrow(/#<região>/);
    expect(() => parseRegionMeta("file=examples/../x.tsx#a")).toThrow(/dentro de examples/);
  });
});

describe("regionOf", () => {
  it("tira o trecho sem marcações nem recuo comum, com regiões aninhadas", () => {
    expect(regionOf(tela, "cancelar", "receita/tela.example.tsx")).toBe(
      "const cancellable = toCancel.filter(canCancel);\nconfirm(count(cancellable));",
    );
  });

  it("aceita a marcação em comentário de JSX", () => {
    expect(regionOf(tela, "acoes", "receita/tela.example.tsx")).toBe("<Button>Cancelar</Button>");
  });

  it("aceita a marcação em comentário de CSS", () => {
    const css =
      '.a { color: red; }\n/* #region tema */\n.light[data-theme="ocean"] {\n  --primary: blue;\n}\n/* #endregion */';
    expect(regionOf(css, "tema", "tema/ocean.css")).toBe(
      '.light[data-theme="ocean"] {\n  --primary: blue;\n}',
    );
    expect(stripRegionMarkers(css)).not.toMatch(/#region|#endregion/);
  });

  it("lança dizendo o que marcar quando a região não existe, repete ou não fecha", () => {
    expect(() => regionOf(tela, "envio", "receita/tela.example.tsx")).toThrow(
      /região "envio" não existe em examples\/receita\/tela\.example\.tsx.*#region envio/,
    );
    expect(() =>
      regionOf("// #region a\n// #endregion\n// #region a\n// #endregion", "a", "x"),
    ).toThrow(/aparece 2 vezes/);
    expect(() => regionOf("// #region a\nconst x = 1;", "a", "x")).toThrow(/não fecha/);
  });
});

describe("stripRegionMarkers", () => {
  it("tira as linhas de marcação e mantém o resto", () => {
    expect(stripRegionMarkers(tela)).not.toMatch(/#region|#endregion/);
    expect(stripRegionMarkers(tela)).toContain("<Button>Cancelar</Button>");
  });
});

describe("fillCodeRegions", () => {
  it("preenche a cerca que pede região e tira a meta", async () => {
    const code = { type: "code", meta: "file=examples/receita/tela.example.tsx#acoes", value: "" };
    const plain = { type: "code", meta: null, value: "pnpm add x" };
    await fillCodeRegions({ type: "root", children: [code, plain] }, (path) =>
      path === "receita/tela.example.tsx" ? tela : undefined,
    );
    expect(code).toEqual({ type: "code", meta: null, value: "<Button>Cancelar</Button>" });
    expect(plain.value).toBe("pnpm add x");
  });

  it("lança quando o arquivo não existe", async () => {
    const tree = { type: "root", children: [{ type: "code", meta: "file=examples/x/y.tsx#a" }] };
    await expect(fillCodeRegions(tree, () => undefined)).rejects.toThrow(/o arquivo não existe/);
  });

  it("lança quando a cerca tem código escrito, que seria trocado sem aviso", async () => {
    const code = { type: "code", meta: "file=examples/x/y.tsx#a", value: "const velho = 1;" };
    await expect(
      fillCodeRegions(
        { type: "root", children: [code] },
        () => "// #region a\nconst x = 1;\n// #endregion",
      ),
    ).rejects.toThrow(/cerca de file=examples\/x\/y\.tsx#a tem código escrito/);
  });
});

describe("regionBalance", () => {
  it("aceita trecho que fecha o que abre", () => {
    expect(regionBalance("<Page>\n  <Button>Salvar</Button>\n  <Chip />\n</Page>")).toBeUndefined();
    expect(regionBalance("const x = { a: [1, 2], b: f(3) };")).toBeUndefined();
    expect(regionBalance('const s = "texto com { e <b";\n// comentário com )')).toBeUndefined();
    expect(regionBalance("@theme static {\n  --breakpoint-md: 50rem;\n}")).toBeUndefined();
  });

  it("acusa tag ou chave que abre e não fecha", () => {
    expect(regionBalance("<Card>\n  <Stack>\n    <Button />\n  </Stack>")).toMatch(/<Card>/);
    expect(regionBalance('{mode === "area" ? (\n  <KitDefaults value={x}>')).toMatch(/abre/);
    expect(regionBalance("  </Stack>\n</Card>")).toMatch(/fecha/);
  });
});

describe("regionOf com trecho desbalanceado", () => {
  it("lança dizendo onde a região corta o código", () => {
    const source = "// #region meio\n<Card>\n  <Stack>\n// #endregion\n  </Stack>\n</Card>";
    expect(() => regionOf(source, "meio", "x/y.example.tsx")).toThrow(
      /região "meio" em examples\/x\/y\.example\.tsx corta o código/,
    );
  });
});

describe("regionFilesOf", () => {
  it("lista uma vez cada arquivo de examples/ que as cercas do MDX citam", () => {
    const mdx = [
      "# Estoque",
      "```tsx file=examples/estoque/tela.example.tsx#filtro",
      "```",
      "Texto.",
      "````tsx file=examples/estoque/tela.example.tsx#total",
      "````",
      "```css file=examples/estoque/tela.css#cor",
      "```",
      "```tsx",
      "const solto = 1;",
      "```",
    ].join("\n");
    expect(regionFilesOf(mdx)).toEqual(["estoque/tela.example.tsx", "estoque/tela.css"]);
  });

  it("ignora a cerca mal escrita (o build a reprova com a mensagem dela)", () => {
    expect(regionFilesOf("```tsx file=../fora.tsx#x\n```")).toEqual([]);
  });
});
