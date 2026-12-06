import { describe, expect, it } from "vitest";
import { checkPage } from "./check-content.mjs";

const examples = new Map([
  [
    "tema/troca.example.tsx",
    "export default function A() {\n  // #region ok\n  const x = 1;\n  // #endregion\n}",
  ],
  ["tema/corta.example.tsx", "{/* #region meio */}\n<Card>\n{/* #endregion */}\n</Card>"],
]);
const ids = new Set(["tema-troca", "tema-corta"]);
const check = (text) => checkPage("pt-BR/recursos/tema.mdx", text, examples, ids);

describe("checkPage", () => {
  it("página limpa não tem problema", () => {
    const text = [
      'import troca from "../../../examples/tema/troca.example.tsx?raw";',
      '<DocExample example={exampleRef("tema-troca", { "troca.tsx": troca })} />',
      "```tsx file=examples/tema/troca.example.tsx#ok",
      "",
      "```",
    ].join("\n");
    expect(check(text)).toEqual([]);
  });

  it("acusa import reservado, raw inexistente e exemplo sem arquivo", () => {
    const text = [
      'import props from "../../../examples/tema/troca.example.tsx?raw";',
      'import x from "../../../examples/tema/nao-existe.tsx?raw";',
      'exampleRef("tema-nada", {})',
      'exampleRef(\n  "tema-outro",',
    ].join("\n");
    const problems = check(text);
    expect(problems).toHaveLength(4);
    expect(problems[0]).toMatch(/:1: o import "props" esconde/);
    expect(problems[1]).toMatch(/:2: importa examples\/tema\/nao-existe\.tsx/);
    expect(problems[2]).toMatch(/:3: exampleRef\("tema-nada"\) sem exemplo/);
    expect(problems[3]).toMatch(/:4: exampleRef\("tema-outro"\)/);
  });

  it("acusa cerca escrita, arquivo e região ausentes e região que corta o código", () => {
    const text = [
      "```tsx file=examples/tema/troca.example.tsx#ok",
      "const velho = 1;",
      "```",
      "```tsx file=examples/tema/nada.tsx#a",
      "```",
      "```tsx file=examples/tema/troca.example.tsx#outra",
      "```",
      "```tsx file=examples/tema/corta.example.tsx#meio",
      "```",
    ].join("\n");
    const problems = check(text);
    expect(problems).toHaveLength(4);
    expect(problems[0]).toMatch(/:1: a cerca .* tem código escrito/);
    expect(problems[1]).toMatch(/:4: .*o arquivo não existe/);
    expect(problems[2]).toMatch(/:6: A região "outra" não existe/);
    expect(problems[3]).toMatch(/:8: A região "meio" .* corta o código/);
  });
});

describe("checkPage com fato da API", () => {
  const page = {
    props: [{ name: "width", type: "W", resolvedType: '"full" | "narrow"', default: '"full"' }],
    slots: [],
    parts: [],
  };
  const load = (name) => (name === "Page" ? page : undefined);

  it("aceita fato que existe e acusa prop, peça e padrão que não existem", () => {
    const text = [
      'O padrão é <ApiDefault of="Page.width" />.',
      'Errado: <ApiDefault of="Page.largura" />.',
      'Sem API: <ApiValues of="Pagina.width" />.',
      'Sem slots: <ApiSlots of="Page" />.',
    ].join("\n");
    const problems = checkPage("pt-BR/x.mdx", text, new Map(), new Set(), load);
    expect(problems).toHaveLength(3);
    expect(problems[0]).toMatch(
      /:2: <ApiDefault of="Page.largura">: .*a prop "largura" não existe/,
    );
    expect(problems[1]).toMatch(/:3: <ApiValues of="Pagina.width">: sem API gerada/);
    expect(problems[2]).toMatch(/:4: <ApiSlots of="Page">: .*não tem slots/);
  });

  it("confere a marcação no texto do .doc.tsx, também com as aspas escapadas", () => {
    const text = [
      "  text: 'O padrão é <ApiDefault of=\"Page.width\" />.',",
      '  text: "Errado: <ApiDefault of=\\"Page.largura\\" />.",',
    ].join("\n");
    const problems = checkPage("pt-BR/componentes/x.doc.tsx", text, new Map(), new Set(), load);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(
      /:2: <ApiDefault of="Page.largura">: .*a prop "largura" não existe/,
    );
  });
});
