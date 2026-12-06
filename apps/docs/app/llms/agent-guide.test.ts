import { describe, expect, it } from "vitest";

import { agentGuide, type AgentGuideEntry } from "./agent-guide";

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
