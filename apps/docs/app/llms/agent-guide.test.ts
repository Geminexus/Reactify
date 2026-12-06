import { describe, expect, it } from "vitest";

import { agentGuide, agentGuideEntries, type AgentGuideEntry, type GuideDoc } from "./agent-guide";

const entries: AgentGuideEntry[] = [
  {
    name: "Chip",
    purpose: "Estado ou etiqueta curta; a cor segue o [tom](/estilos/cor) do kit.",
    from: "@geminexus/reactify",
    usage: '<Chip color="success">\n  Pago\n</Chip>',
  },
  {
    name: "Button",
    purpose: "Ação clicável, com [carregando](/componentes/button#loading) e motivo do bloqueio.",
    from: "@geminexus/reactify",
    usage: "<Button>\n  Aprovar pedido\n</Button>",
  },
  // Membro de uma página: entra na tabela, sem exemplo próprio.
  {
    name: "ChipGroup",
    purpose: "Chips que marcam: filtros de status.",
    from: "@geminexus/reactify",
    usage: "",
  },
];

describe("agentGuide", () => {
  const guide = agentGuide(entries);

  it("monta a tabela em ordem de nome, com o import de cada peça", () => {
    const rows = guide.split("\n").filter((line) => /^\| `/.test(line));
    expect(rows).toEqual([
      "| `Button` | Ação clicável, com carregando e motivo do bloqueio. | `@geminexus/reactify` |",
      "| `Chip` | Estado ou etiqueta curta; a cor segue o tom do kit. | `@geminexus/reactify` |",
      "| `ChipGroup` | Chips que marcam: filtros de status. | `@geminexus/reactify` |",
    ]);
  });

  it("dá o exemplo mínimo de cada peça com uso, com o import, na mesma ordem", () => {
    const button = [
      "```tsx",
      'import { Button } from "@geminexus/reactify";',
      "",
      "<Button>",
      "  Aprovar pedido",
      "</Button>",
      "```",
    ].join("\n");
    const chip = [
      "```tsx",
      'import { Chip } from "@geminexus/reactify";',
      "",
      '<Chip color="success">',
      "  Pago",
      "</Chip>",
      "```",
    ].join("\n");
    expect(guide).toContain(button);
    expect(guide).toContain(chip);
    expect(guide.indexOf(button)).toBeLessThan(guide.indexOf(chip));
    // O membro sem uso não ganha bloco vazio.
    expect(guide).not.toContain("import { ChipGroup }");
  });

  it("o import do exemplo traz também as outras peças do guia que o código usa", () => {
    const shell = agentGuide([
      ...entries,
      {
        name: "AppShell",
        purpose: "A casca da tela.",
        from: "@geminexus/reactify",
        usage: "<AppShell appBar={<Button>Sair</Button>} start={<Marca />} />",
      },
    ]);
    // `Marca` é do app, não do kit: fica fora do import.
    expect(shell).toContain('import { AppShell, Button } from "@geminexus/reactify";');
  });

  it("não leva link Markdown: o guia vale fora do site", () => {
    expect(guide).not.toMatch(/\]\(/);
  });
});

// A API mínima de uma peça, como o `build-api.mjs` a grava.
function api(name: string, props: { name: string; required?: boolean }[] = [], extra = {}) {
  return {
    name,
    description: `${name} do kit, numa frase. Detalhe que não entra.`,
    import: "@geminexus/reactify",
    props: props.map((prop) => ({ type: "string", description: "", required: false, ...prop })),
    ...extra,
  };
}

const button: GuideDoc = {
  name: "Button",
  slug: "button",
  summary: "Dispara uma ação.",
  usage: {
    controls: [{ prop: "variant", kind: "segment", options: ["flat", "text"] }],
    children: "Salvar",
  },
};

describe("agentGuideEntries", () => {
  const apis = new Map([
    ["Button", api("Button")],
    ["Toaster", api("Toaster")],
    ["SplitLayout", api("SplitLayout", [{ name: "aside", required: true }])],
    ["TextField", api("TextField")],
    ["TextareaField", api("TextareaField")],
    ["Interna", api("Interna", [], { internal: true })],
  ]);
  const entries = (docs: GuideDoc[]) => agentGuideEntries(docs, (name) => apis.get(name));

  it("monta a peça da página com o Uso inicial, o import e o summary", () => {
    expect(entries([button])).toEqual([
      {
        name: "Button",
        purpose: "Dispara uma ação.",
        from: "@geminexus/reactify",
        usage: '<Button variant="flat">\n  Salvar\n</Button>',
      },
    ]);
  });

  // O Uso do Toaster desenha um cartão parado; o código a copiar é o `toast()`.
  it("o uso próprio do guia vence o Uso; `false` tira o exemplo; os extras entram", () => {
    const toaster: GuideDoc = {
      name: "Toaster",
      slug: "toaster",
      summary: "O host dos avisos.",
      usage: { controls: [] },
      agent: {
        usage: false,
        extras: [{ name: "toast", text: "Aviso passageiro.", usage: 'toast.success("Salvo")' }],
      },
    };
    const own = { ...button, agent: { usage: "<Button>Aprovar</Button>" } };
    expect(entries([toaster, own]).map(({ name, usage }) => [name, usage])).toEqual([
      ["Toaster", ""],
      ["Button", "<Button>Aprovar</Button>"],
      ["toast", 'toast.success("Salvo")'],
    ]);
  });

  it("o Uso sem prop obrigatória lança dizendo qual pôr em `usage.codeProps`", () => {
    const split: GuideDoc = {
      name: "SplitLayout",
      slug: "split-layout",
      summary: "Conteúdo e lateral.",
      usage: { controls: [], children: "<Itens />" },
    };
    expect(() => entries([split])).toThrow(/SplitLayout.*split-layout.*`aside`.*usage\.codeProps/);
    const ok = { ...split, usage: { ...split.usage, codeProps: { aside: "<Resumo />" } } };
    expect(entries([ok])[0].usage).toContain("aside={<Resumo />}");
  });

  it("a peça sem ApiDoc lança; a página de peça interna fica fora", () => {
    expect(() => entries([{ ...button, name: "Sumida" }])).toThrow(/Sumida.*ApiDoc/);
    expect(entries([{ ...button, name: "Interna" }])).toEqual([]);
  });

  // A frase da página agrupada fala da família; a linha da peça principal
  // diz o que ela é, pela 1ª frase do TSDoc.
  it("na página com membros, a peça principal usa a 1ª frase do TSDoc", () => {
    const family: GuideDoc = {
      name: "TextField",
      slug: "campos-de-texto",
      summary: "Digitar texto, senha e dinheiro.",
      usage: { controls: [] },
      members: [{ name: "TextareaField", text: "Texto longo. Cresce com o conteúdo." }],
    };
    expect(entries([family]).map(({ name, purpose }) => [name, purpose])).toEqual([
      ["TextField", "TextField do kit, numa frase."],
      ["TextareaField", "Texto longo."],
    ]);
  });
});
