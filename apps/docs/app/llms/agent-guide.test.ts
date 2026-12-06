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

  // `Page` no meio de um texto não é a peça: só a tag `<Page` ou a chamada
  // de função (nome minúsculo) entram no import.
  it("o import não confunde o nome da peça com o mesmo nome num texto ou num prefixo", () => {
    const text = agentGuide([
      { name: "Page", purpose: "Página.", from: "@geminexus/reactify", usage: "" },
      { name: "Chip", purpose: "Rótulo.", from: "@geminexus/reactify", usage: "" },
      {
        name: "Button",
        purpose: "Ação.",
        from: "@geminexus/reactify",
        usage: '<Button label="Abrir Page (nova)" icon={<ChipGroupIcon />} />',
      },
    ]);
    expect(text).toContain('import { Button } from "@geminexus/reactify";');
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
    ["Chip", api("Chip", [{ name: "label", required: true }])],
    ["Row", api("Row")],
    ["Page", api("Page")],
  ]);
  const entries = (docs: GuideDoc[]) => agentGuideEntries(docs, (name) => apis.get(name));

  it("monta a peça da página com o Uso inicial, o import e o summary", () => {
    expect(entries([button])).toEqual([
      {
        name: "Button",
        purpose: "Dispara uma ação.",
        from: "@geminexus/reactify",
        usage: "<Button>\n  Salvar\n</Button>",
      },
    ]);
  });

  // O Uso do guia é o código com os controles nos valores iniciais: a prop
  // que só repete esse valor é ruído para quem copia.
  it("o exemplo de uso omite prop no valor inicial do controle", () => {
    const page: GuideDoc = {
      name: "Page",
      slug: "page",
      summary: "A página.",
      usage: {
        controls: [
          { prop: "rounded", kind: "segment", options: ["sm", "md", "full"], initial: "sm" },
          {
            prop: "density",
            kind: "segment",
            options: ["compact", "default", "comfortable"],
            initial: "default",
          },
          { prop: "headerVariant", kind: "segment", options: ["plain", "surface"] },
          { prop: "loading", kind: "switch", initial: true },
        ],
        codeProps: { title: '"Pedidos"' },
        children: "<Lista />",
      },
    };
    const text = entries([page])[0].usage;
    expect(text).not.toContain('rounded="sm"');
    expect(text).not.toContain('density="default"');
    expect(text).not.toContain('headerVariant="plain"');
    // O que o exemplo precisa fica: o `title` fixo e o interruptor ligado.
    expect(text).toContain('title={"Pedidos"}');
    expect(text).toContain("loading");
  });

  // Fora do vocabulário do `KitProvider`, o valor inicial é escolha do exemplo
  // e não o padrão da peça: a prop fica no código a copiar.
  it("o exemplo de uso mantém a prop cujo inicial difere do padrão real", () => {
    const page: GuideDoc = {
      name: "Page",
      slug: "page",
      summary: "A página.",
      usage: {
        controls: [
          { prop: "preset", kind: "segment", options: ["text", "list"], initial: "list" },
          {
            prop: "defaultValue",
            kind: "segment",
            options: ["dados", "pagamento"],
            initial: "pagamento",
          },
          { prop: "variant", kind: "segment", options: ["flat", "outlined"], initial: "outlined" },
        ],
      },
    };
    const text = entries([page])[0].usage;
    expect(text).toContain('preset="list"');
    expect(text).toContain('defaultValue="pagamento"');
    expect(text).not.toContain('variant="outlined"');
  });

  // O padrão real nem sempre é extraível da API (vem do contexto ou de um
  // `config`): o controle declara que o inicial é o padrão e a prop sai do Uso.
  it("o exemplo de uso omite a prop do controle marcado com `initialIsDefault`", () => {
    const page: GuideDoc = {
      name: "Page",
      slug: "page",
      summary: "A página.",
      usage: {
        controls: [
          {
            prop: "layout",
            kind: "segment",
            options: ["dropzone", "input"],
            initialIsDefault: true,
          },
          {
            prop: "preset",
            kind: "segment",
            options: ["text", "list"],
            initial: "list",
          },
        ],
      },
    };
    const text = entries([page])[0].usage;
    expect(text).not.toContain("layout=");
    expect(text).toContain('preset="list"');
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

  // O `<ChipGroup` vem antes do `<Chip` no código: a conferência lê a tag
  // da peça, não a de outra com o mesmo prefixo.
  it("confere a tag da própria peça, não a de outra com o mesmo prefixo", () => {
    const chip: GuideDoc = {
      name: "Chip",
      slug: "chip",
      summary: "Rótulo.",
      usage: { controls: [] },
      agent: { usage: '<ChipGroup>\n  <Chip label="Pago" />\n</ChipGroup>' },
    };
    expect(entries([chip])[0].usage).toContain('<Chip label="Pago" />');
  });

  // Com spread, o build não sabe o que o objeto leva: a mensagem diz que a
  // prop obrigatória tem de estar escrita.
  it("o Uso com spread sem a prop obrigatória lança dizendo para escrevê-la", () => {
    const split: GuideDoc = {
      name: "SplitLayout",
      slug: "split-layout",
      summary: "Conteúdo e lateral.",
      usage: { controls: [] },
      agent: { usage: "<SplitLayout {...props}>\n  <Itens />\n</SplitLayout>" },
    };
    expect(() => entries([split])).toThrow(/spread.*escreva/);
  });

  it("a peça sem ApiDoc lança; a página de peça interna fica fora", () => {
    expect(() => entries([{ ...button, name: "Sumida" }])).toThrow(/Sumida.*ApiDoc/);
    expect(entries([{ ...button, name: "Interna" }])).toEqual([]);
  });

  // A frase da página agrupada fala da família; a linha da peça principal
  // diz o que ela é, pela 1ª frase do TSDoc.
  // A página de família (título próprio, "Campos de texto") fala do grupo;
  // a página de uma peça com membros (Row com Col e Container) fala da peça,
  // e o summary dela segue.
  it("na página de família, a peça principal usa a 1ª frase do TSDoc", () => {
    const row: GuideDoc = {
      name: "Row",
      slug: "row",
      summary: "Grade de 12 colunas, com Col e Container.",
      usage: { controls: [] },
      members: [{ name: "TextareaField", text: "Texto longo." }],
    };
    expect(entries([row])[0].purpose).toBe("Grade de 12 colunas, com Col e Container.");
    const family: GuideDoc = {
      name: "TextField",
      title: "Campos de texto",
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
