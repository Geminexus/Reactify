import { describe, expect, it } from "vitest";

import type { ApiDoc, TypeDoc } from "../api/api-doc";
import type { ComponentDoc, ExampleRef } from "../doc/define";
import type { PrimitiveFamilyDoc } from "../doc/primitive-family";
import { ptBR } from "../i18n/pt-BR";
import {
  apiMarkdown,
  apiPageMarkdown,
  componentDocMarkdown,
  llmsComponents,
  llmsFull,
  llmsIndex,
  mdxMarkdown,
  primitiveFamilyMarkdown,
  typePageMarkdown,
  type LlmsPage,
} from "./markdown";

const context = { messages: ptBR, base: "/Reactify/" };

const chipApi: ApiDoc = {
  name: "Chip",
  description: "Marca um estado curto.\n\nAceita ícone.",
  import: "@geminexus/reactify",
  props: [
    {
      name: "variant",
      type: '"tonal" | "flat"',
      default: '"tonal"',
      description: "Estilo do chip.",
      required: false,
    },
    { name: "label", type: "string", description: "Texto\ndo chip.", required: true },
  ],
  events: [{ name: "onClose", type: "() => void", description: "Ao fechar." }],
  slots: [],
  parts: ["label", "close"],
  inherits: ["react"],
};

const example = (id: string, files: ExampleRef["files"]): ExampleRef => ({
  id,
  load: () => Promise.resolve({ default: () => null }),
  files,
});

const chipDoc: ComponentDoc = {
  name: "Chip",
  slug: "chip",
  category: "contencao",
  summary: "Marca um estado curto, como o `status` de um pedido.",
  thumbnail: null,
  usage: { component: () => null, controls: [] },
  api: ["Chip"],
  guide: {
    props: [
      {
        title: "Cor do estado",
        text: "Um tom por estado; veja [Cor](/estilos/cor).",
        example: example("chip-status", [
          { name: "status.tsx", source: "function Status() {\n  return <Chip>Pago</Chip>;\n}" },
          { name: "pedidos.ts", source: "export const pedidos = [];" },
        ]),
      },
    ],
    examples: [
      {
        title: "Filtros de entrega",
        text: "No celular, o título fica acima dos filtros.",
        example: example("chip-filtros", [
          { name: "filtros.tsx", source: "function Filtros() {\n  return null;\n}" },
        ]),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Enter", "Espaço"], action: "Marca o filtro." }],
    notes: ["O chip só de leitura é texto."],
  },
};

describe("componentDocMarkdown", () => {
  const markdown = componentDocMarkdown(chipDoc, [chipApi], context);

  it("abre com o título, o resumo e o import da peça", () => {
    expect(markdown).toMatch(/^# Chip\n\nMarca um estado curto, como o `status` de um pedido\.\n/);
    expect(markdown).toContain('import { Chip } from "@geminexus/reactify";');
  });

  it("leva cada seção do Guia com o texto e o fonte de cada arquivo em bloco tsx", () => {
    expect(markdown).toContain("### Props\n\n#### Cor do estado\n\nUm tom por estado;");
    expect(markdown).toContain(
      '```tsx title="status.tsx"\nfunction Status() {\n  return <Chip>Pago</Chip>;\n}\n```',
    );
    expect(markdown).toContain('```ts title="pedidos.ts"\nexport const pedidos = [];\n```');
    expect(markdown).toContain("### Exemplos\n\n#### Filtros de entrega");
  });

  it("importa todas as peças da página que saem do mesmo módulo, numa linha", () => {
    const groupApi: ApiDoc = { ...chipApi, name: "ChipGroup" };
    const primitive: ApiDoc = { ...chipApi, name: "Kbd", import: "@geminexus/reactify/primitives" };
    const text = componentDocMarkdown(
      { ...chipDoc, api: ["Chip", "ChipGroup", "Kbd"] },
      [chipApi, groupApi, primitive],
      context,
    );
    expect(text).toContain(
      '```tsx\nimport { Chip, ChipGroup } from "@geminexus/reactify";\nimport { Kbd } from "@geminexus/reactify/primitives";\n```',
    );
  });

  it("leva as peças da família, cada uma com título, frase, exemplo e o import de todas", () => {
    const fieldApi: ApiDoc = { ...chipApi, name: "TextField" };
    const textareaApi: ApiDoc = { ...chipApi, name: "TextareaField" };
    const text = componentDocMarkdown(
      {
        ...chipDoc,
        name: "TextField",
        title: "Campos de texto",
        slug: "campos-de-texto",
        api: ["TextField", "TextareaField"],
        members: [
          {
            name: "TextareaField",
            text: "Texto longo, como a observação de um pedido.",
            example: example("campos-de-texto-observacao", [
              {
                name: "observacao.tsx",
                source:
                  'function Observacao() {\n  return <TextareaField label="Observação" />;\n}',
              },
            ]),
          },
        ],
      },
      [fieldApi, textareaApi],
      context,
    );
    expect(text).toMatch(/^# Campos de texto\n/);
    expect(text).toContain(
      '```tsx\nimport { TextField, TextareaField } from "@geminexus/reactify";\n```',
    );
    expect(text).toContain(
      "## Peças\n\n### TextareaField\n\nTexto longo, como a observação de um pedido.",
    );
    expect(text).toContain(
      '```tsx title="observacao.tsx"\nfunction Observacao() {\n  return <TextareaField label="Observação" />;\n}\n```',
    );
    expect(text).toContain("[API do TextareaField](/Reactify/api/TextareaField.md)");
    expect(text.indexOf("## Peças")).toBeLessThan(text.indexOf("## Guia"));
  });

  it("fecha com Veja também, levando à página quando há e à API quando não", () => {
    const text = componentDocMarkdown(
      { ...chipDoc, related: ["Button", "ActionMenu"] },
      [chipApi],
      {
        ...context,
        pageOf: (name) => (name === "Button" ? "/componentes/button" : undefined),
      },
    );
    expect(text).toContain(
      "## Veja também\n\n- [Button](/Reactify/componentes/button.md)\n- [ActionMenu](/Reactify/api/ActionMenu.md)",
    );
  });

  it("aponta os links do site para o .md com a base", () => {
    expect(markdown).toContain("[Cor](/Reactify/estilos/cor.md)");
  });

  it("aceita base absoluta (o endereço publicado, DOCS_SITE_URL)", () => {
    const text = componentDocMarkdown(chipDoc, [chipApi], {
      ...context,
      base: "https://exemplo.dev/Reactify/",
    });
    expect(text).toContain("[Cor](https://exemplo.dev/Reactify/estilos/cor.md)");
  });

  it("traz a tabela de API do ApiDoc, com a barra escapada e a obrigatória marcada", () => {
    expect(markdown).toContain("| Nome | Tipo | Padrão | Descrição |");
    expect(markdown).toContain(
      '| `variant` | `"tonal" \\| "flat"` | `"tonal"` | Estilo do chip. |',
    );
    expect(markdown).toContain("| `label` (obrigatória) | `string` | — | Texto do chip. |");
    expect(markdown).toContain("| `onClose` | `() => void` | Ao fechar. |");
    expect(markdown).toContain("`classNames.label`");
  });

  it("marca a prop que aceita breakpoint, junto da obrigatória", () => {
    const text = apiMarkdown(
      {
        ...chipApi,
        props: [
          { ...chipApi.props[0], responsive: true },
          { ...chipApi.props[1], responsive: true },
        ],
      },
      context,
    );
    expect(text).toContain('| `variant` (aceita breakpoint) | `"tonal" \\| "flat"` |');
    expect(text).toContain("| `label` (obrigatória, aceita breakpoint) | `string` |");
  });

  it("lista os data-* de cada parte, com a raiz e os valores do enumerado", () => {
    const text = apiMarkdown(
      {
        ...chipApi,
        states: [
          { part: "root", attr: "data-selected", when: "Marcado." },
          {
            part: ["root", "close"],
            attr: "data-tone",
            values: ["calm", "loud"],
            when: "O tom.",
          },
        ],
      },
      context,
    );
    expect(text).toContain(
      [
        "- `className`",
        "  - `data-selected`: Marcado.",
        '  - `data-tone` (`"calm" | "loud"`): O tom.',
        "- `classNames.label`",
        "- `classNames.close`",
        '  - `data-tone` (`"calm" | "loud"`): O tom.',
      ].join("\n"),
    );
  });

  it("sem estado na raiz, a lista de partes fica só com as partes", () => {
    expect(apiMarkdown(chipApi, context)).toContain("- `classNames.label`\n- `classNames.close`");
    expect(apiMarkdown(chipApi, context)).not.toContain("- `className`");
  });

  it("fecha com a acessibilidade: teclas e notas", () => {
    expect(markdown).toContain("| `Enter` `Espaço` | Marca o filtro. |");
    expect(markdown).toContain("- O chip só de leitura é texto.");
  });
});

describe("mdxMarkdown", () => {
  const source = [
    "---",
    "title: Instalação",
    "description: Instale o pacote.",
    "section: comecar",
    "---",
    "",
    'import { Example } from "../../app/page/example";',
    "",
    "## Instale",
    "",
    "Rode o comando e siga para [Customização](/conceitos/customizacao#camadas).",
    "",
    '<Example id="x" />',
    "",
    "<Callout>",
    "",
    "Texto **dentro** do bloco.",
    "",
    "</Callout>",
    "",
    "{/* nota para quem edita */}",
    "",
    '<ApiTable name="Chip" />',
    "",
  ].join("\n");

  // Sem `<DocExample>`, nenhum arquivo de exemplo é lido.
  const mdxContext = { ...context, loadExampleFile: () => undefined };

  it("vira Markdown sem o JSX: prosa e conteúdo de bloco ficam, o resto sai", async () => {
    const markdown = await mdxMarkdown(source, { ...mdxContext, loadApi: () => chipApi });
    expect(markdown).toMatch(/^# Instalação\n\nInstale o pacote\.\n/);
    expect(markdown).toContain("## Instale");
    expect(markdown).toContain("[Customização](/Reactify/conceitos/customizacao.md#camadas)");
    expect(markdown).toContain("Texto **dentro** do bloco.");
    expect(markdown).not.toMatch(/import|<Example|<Callout|nota para quem edita|section:/);
  });

  it("troca o <ApiTable> pela tabela Markdown do ApiDoc", async () => {
    const markdown = await mdxMarkdown(source, { ...mdxContext, loadApi: () => chipApi });
    expect(markdown).not.toContain("<ApiTable");
    expect(markdown).toContain(
      '| `variant` | `"tonal" \\| "flat"` | `"tonal"` | Estilo do chip. |',
    );
  });

  it("troca um bloco com texto próprio (`blocks`) pelo Markdown dele", async () => {
    const markdown = await mdxMarkdown(
      "---\ntitle: Todos\ndescription: x\nsection: componentes\n---\n\n<ComponentCatalog />\n",
      {
        ...mdxContext,
        loadApi: () => chipApi,
        blocks: { ComponentCatalog: "## Casca\n\n- AppBar" },
      },
    );
    expect(markdown).toContain("## Casca\n\n- AppBar");
    expect(markdown).not.toContain("ComponentCatalog");
  });

  it("lança quando o <ApiTable> pede uma API que não existe", async () => {
    await expect(mdxMarkdown(source, { ...mdxContext, loadApi: () => undefined })).rejects.toThrow(
      /ApiTable.*Chip/,
    );
  });

  const withExample = [
    "---",
    "title: Primeira tela",
    "description: Uma lista de pedidos.",
    "section: comecar",
    "---",
    "",
    'import { exampleRef } from "../../../app/doc/define";',
    'import lista from "../../../examples/x/lista.example.tsx?raw";',
    'import dados from "../../../examples/x/dados.ts?raw";',
    "",
    "## Monte a lista",
    "",
    '<DocExample title="Lista de pedidos" example={exampleRef("x-lista", { "lista.tsx": lista, "dados.ts": dados }, "app")} />',
    "",
  ].join("\n");
  const files: Record<string, string> = {
    "x/lista.example.tsx": [
      'import { pedidos } from "./dados";',
      "",
      "export default function Lista() {",
      "  return <p>{pedidos.length} pedidos</p>;",
      "}",
      "",
    ].join("\n"),
    "x/dados.ts": 'export const pedidos = ["PED-1042"];\n',
  };
  const read = (file: string) => Promise.resolve(files[file]);

  it("troca o <DocExample> pelo título e um bloco por arquivo, com o nome, como na página de componente", async () => {
    const loaded: string[] = [];
    const markdown = await mdxMarkdown(withExample, {
      ...context,
      loadApi: () => undefined,
      loadExampleFile: (file) => {
        loaded.push(file);
        return read(file);
      },
    });
    expect(loaded).toEqual(["x/lista.example.tsx", "x/dados.ts"]);
    // O de entrada sai sem o `export default`, como o leitor o cola no app.
    expect(markdown).toContain(
      [
        "### Lista de pedidos",
        "",
        '```tsx title="lista.tsx"',
        'import { pedidos } from "./dados";',
        "",
        "function Lista() {",
        "  return <p>{pedidos.length} pedidos</p>;",
        "}",
        "```",
        "",
        '```ts title="dados.ts"',
        'export const pedidos = ["PED-1042"];',
        "```",
      ].join("\n"),
    );
    expect(markdown).not.toMatch(/DocExample|exampleRef|\?raw/);
  });

  it("preenche a cerca `file=examples/…#região` com o trecho do exemplo", async () => {
    const source = [
      "---",
      "title: Trecho",
      "---",
      "",
      "```tsx file=examples/x/tela.example.tsx#total",
      "```",
      "",
    ].join("\n");
    const tela =
      "export default function Tela() {\n  // #region total\n  return <p>{total}</p>;\n  // #endregion\n}\n";
    const markdown = await mdxMarkdown(source, {
      ...context,
      loadApi: () => undefined,
      loadExampleFile: (file) => (file === "x/tela.example.tsx" ? tela : undefined),
    });
    expect(markdown).toContain("```tsx\nreturn <p>{total}</p>;\n```");
  });

  it("dá a cada <DocExample> o próprio título, mesmo com o id repetido", async () => {
    const twice = withExample.concat(
      '\n<DocExample title="Lista no celular" example={exampleRef("x-lista", { "lista.tsx": lista, "dados.ts": dados }, "app")} />\n',
    );
    const markdown = await mdxMarkdown(twice, {
      ...context,
      loadApi: () => undefined,
      loadExampleFile: read,
    });
    expect(markdown).toContain("### Lista de pedidos");
    expect(markdown).toContain("### Lista no celular");
  });

  it("lança quando o <DocExample> pede um exemplo sem arquivo", async () => {
    await expect(
      mdxMarkdown(withExample, {
        ...context,
        loadApi: () => undefined,
        loadExampleFile: () => undefined,
      }),
    ).rejects.toThrow(/x-lista.*Crie examples\/<slug>\/<nome>\.example\.tsx/);
  });

  it("lança quando o 1º arquivo não é o do id", async () => {
    await expect(
      mdxMarkdown(withExample.replace('exampleRef("x-lista"', 'exampleRef("x-outra"'), {
        ...context,
        loadApi: () => undefined,
        loadExampleFile: read,
      }),
    ).rejects.toThrow(/x-outra.*examples\/x\/lista\.example\.tsx.*não é o exemplo/);
  });

  it("lança quando um arquivo do exampleRef não vem de um import `?raw` de examples/", async () => {
    await expect(
      mdxMarkdown(withExample.replace('"dados.ts": dados', '"dados.ts": "texto"'), {
        ...context,
        loadApi: () => undefined,
        loadExampleFile: read,
      }),
    ).rejects.toThrow(/dados\.ts.*\?raw/);
  });

  it("lança quando o <DocExample> não tem o id em texto literal", async () => {
    await expect(
      mdxMarkdown(withExample.replace('exampleRef("x-lista"', "exampleRef(id"), {
        ...context,
        loadApi: () => undefined,
        loadExampleFile: read,
      }),
    ).rejects.toThrow(/DocExample.*exampleRef\("<slug>-<nome>"/);
  });
});

const pages: LlmsPage[] = [
  {
    path: "/comecar/instalacao",
    title: "Instalação",
    description: "Instale o pacote.",
    section: "comecar",
    markdown: "# Instalação\n\nInstale o pacote.\n",
  },
  {
    path: "/componentes/chip",
    title: "Chip",
    description: "Marca um estado curto.",
    section: "componentes",
    markdown: "# Chip\n\nMarca um estado curto.\n",
  },
  {
    path: "/api/Button",
    title: "Button",
    description: "Botão de ação.",
    section: "api",
    markdown: "# Button\n\nBotão de ação.\n",
  },
];

describe("llmsIndex", () => {
  it("lista título, descrição e link .md por seção, na ordem do menu", () => {
    const text = llmsIndex(pages, context);
    expect(text).toMatch(/^# Reactify\n\n> /);
    expect(text).toContain("/Reactify/llms-full.txt");
    // O guia do agente, com a base: o agente acha "qual peça usar" pelo índice.
    expect(text).toContain("(/Reactify/guia-do-agente.md)");
    expect(text).toContain(
      "## Começar\n\n- [Instalação](/Reactify/comecar/instalacao.md): Instale o pacote.",
    );
    expect(text).toContain("## Componentes\n\n- [Chip](/Reactify/componentes/chip.md)");
    expect(text).toContain("## API\n\n- [Button](/Reactify/api/Button.md): Botão de ação.");
    expect(text.indexOf("## Começar")).toBeLessThan(text.indexOf("## Componentes"));
    expect(text.indexOf("## Componentes")).toBeLessThan(text.indexOf("## API"));
  });
});

describe("llmsComponents e llmsFull", () => {
  it("llms-components leva só os componentes (página e API)", () => {
    const text = llmsComponents(pages);
    expect(text).toContain("# Chip");
    expect(text).toContain("# Button");
    expect(text).not.toContain("# Instalação");
  });

  it("llms-full concatena todos os .md, na ordem dada", () => {
    const text = llmsFull(pages);
    for (const page of pages) expect(text).toContain(page.markdown.trim());
    expect(text.indexOf("# Instalação")).toBeLessThan(text.indexOf("# Chip"));
  });
});

describe("peça interna (`internal` no ApiDoc)", () => {
  const withInternal: LlmsPage[] = [
    ...pages,
    {
      path: "/api/TextFieldRenderer",
      title: "TextFieldRenderer",
      description: "Texto de uma linha.",
      section: "api",
      internal: true,
      markdown: "# TextFieldRenderer\n\nInterno.\n",
    },
  ];

  it("fica fora do llms.txt, do llms-full e do llms-components", () => {
    expect(llmsIndex(withInternal, context)).not.toContain("TextFieldRenderer");
    expect(llmsFull(withInternal)).not.toContain("TextFieldRenderer");
    expect(llmsComponents(withInternal)).not.toContain("TextFieldRenderer");
    expect(llmsFull(withInternal)).toContain("# Button");
  });
});

describe("intro do llms.txt", () => {
  it("diz que o .md vem sem a barra final", () => {
    expect(llmsIndex(pages, context)).toMatch(/sem a barra final/);
  });

  it("dá o exemplo de endereço com a base do build, como os outros links", () => {
    const text = llmsIndex(pages, context);
    expect(text).toContain("`/Reactify/componentes/button.md`");
    expect(text).not.toMatch(/[^y]\/componentes\/button\.md`/);
  });

  it("anuncia os JSON da API com a base: peça, primitivo, índice e tipo", () => {
    const text = llmsIndex(pages, context);
    expect(text).toContain("`/Reactify/api/<Nome>.json`");
    expect(text).toContain("`/Reactify/api/primitives/<Nome>.json`");
    expect(text).toContain("[/Reactify/api/index.json](/Reactify/api/index.json)");
    expect(text).toContain("`/Reactify/api/types/<chave>.json`");
  });
});

describe("primitiveFamilyMarkdown", () => {
  const inputApi: ApiDoc = {
    ...chipApi,
    name: "Input",
    description: "Campo de texto cru.",
    import: "@geminexus/reactify/primitives",
  };
  const family: PrimitiveFamilyDoc = {
    name: "Entradas",
    slug: "entradas",
    summary: "Os campos crus; veja [Formulário](/componentes/text-field).",
    sections: [
      {
        title: "Input",
        text: "Uma linha de texto.",
        api: ["Input"],
        example: example("entradas-input", [
          { name: "input.tsx", source: "function Busca() {\n  return <Input />;\n}" },
        ]),
      },
    ],
  };
  const markdown = primitiveFamilyMarkdown(family, [inputApi], context);

  it("abre com o título e o resumo, com os links para o .md", () => {
    expect(markdown).toMatch(
      /^# Entradas\n\nOs campos crus; veja \[Formulário\]\(\/Reactify\/componentes\/text-field\.md\)\./,
    );
  });

  it("dá a cada primitivo o texto, o import, o exemplo e a API", () => {
    expect(markdown).toContain("## Input\n\nUma linha de texto.");
    expect(markdown).toContain('import { Input } from "@geminexus/reactify/primitives";');
    expect(markdown).toContain('```tsx title="input.tsx"\nfunction Busca()');
    expect(markdown).toContain("### Props");
    expect(markdown.indexOf("## Input")).toBeLessThan(markdown.indexOf("### Props"));
  });
});

describe("tipos do kit no Markdown", () => {
  it("a API liga cada tipo do kit citado ao .md dele", () => {
    const markdown = apiMarkdown({ ...chipApi, types: ["ChipVariant", "KitColor"] }, context);
    expect(markdown).toContain(
      "Tipos do kit citados: [ChipVariant](/Reactify/api/tipos/ChipVariant.md), [KitColor](/Reactify/api/tipos/KitColor.md).",
    );
  });

  const variant: TypeDoc = {
    id: "ChipVariant",
    name: "ChipVariant",
    kind: "type",
    import: "@geminexus/reactify",
    description: "Estilo do chip.",
    definition: 'type ChipVariant = "tonal" | "flat";',
    usedIn: [
      { path: "Chip", members: ["variant"] },
      { path: "primitives/Badge", members: ["variant"] },
    ],
    usedByTypes: ["ChipAppearance"],
    types: [],
    lines: [],
  };

  it("a página do tipo traz o import, a definição em ts e onde é usado", () => {
    const markdown = typePageMarkdown(variant, context, { Badge: "conteudo" });
    expect(markdown).toContain('import type { ChipVariant } from "@geminexus/reactify";');
    expect(markdown).toContain('```ts\ntype ChipVariant = "tonal" | "flat";\n```');
    expect(markdown).toContain("- [Chip](/Reactify/api/Chip.md): `variant`");
    expect(markdown).toContain("[ChipAppearance](/Reactify/api/tipos/ChipAppearance.md)");
  });

  it("o primitivo em 'Usado em' liga à página da família dele (sem família, fica o nome)", () => {
    expect(typePageMarkdown(variant, context, { Badge: "conteudo" })).toContain(
      "- [Badge (primitivo)](/Reactify/primitivos/conteudo.md): `variant`",
    );
    expect(typePageMarkdown(variant, context, {})).toContain("- Badge (primitivo): `variant`");
  });

  it("tipo de nome repetido: título com o nome, JSON e links pela chave", () => {
    const markdown = typePageMarkdown(
      { ...variant, id: "ColSpan-field-types", name: "ColSpan", import: undefined, internal: true },
      context,
      {},
    );
    expect(markdown).toMatch(/^# ColSpan\n/);
    expect(markdown).toContain("/Reactify/api/types/ColSpan-field-types.json");
  });

  it("a página do tipo lista os tipos que a definição cita, pela chave", () => {
    const markdown = typePageMarkdown(
      { ...variant, types: ["ColSpan-components-form-field-types"] },
      context,
      {},
    );
    expect(markdown).toContain(
      "Tipos do kit citados: [ColSpan-components-form-field-types](/Reactify/api/tipos/ColSpan-components-form-field-types.md).",
    );
  });

  it("a página de API e o llms.txt dizem onde fica o JSON de cada tipo, pela chave", () => {
    const where = "/Reactify/api/types/<chave>.json";
    expect(apiPageMarkdown(chipApi, context)).toContain(where);
    expect(llmsIndex([], context)).toContain(where);
  });

  it("o tipo interno não ganha import: diz que o kit não o exporta", () => {
    const markdown = typePageMarkdown(
      { ...variant, import: undefined, internal: true },
      context,
      {},
    );
    expect(markdown).not.toContain("import type");
    expect(markdown).toContain(ptBR.api.types.internal);
  });
});
