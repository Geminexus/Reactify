import { describe, expect, it } from "vitest";

import {
  assertExamplesExist,
  assertUniqueSlugs,
  docExampleIds,
  entryFromDoc,
  entryFromMdx,
  exampleIds,
  homeRoutes,
  pageFromDoc,
  pageRoutes,
  routeSignature,
  usageFrameSlugs,
  type SourcePage,
} from "./content-source";

describe("homeRoutes", () => {
  it("dá o início de cada idioma ativo além do pt-BR, que fica no `index`", () => {
    expect(homeRoutes(["pt-BR", "en", "es"])).toEqual([
      { id: "home:en", path: "/en" },
      { id: "home:es", path: "/es" },
    ]);
  });

  it("não dá rota extra com só o pt-BR", () => {
    expect(homeRoutes(["pt-BR"])).toEqual([]);
  });
});

const mdx = (frontmatter: string) => `---\n${frontmatter}\n---\n\nTexto.\n`;

describe("entryFromMdx", () => {
  it("tira o idioma e o slug do caminho e os campos do frontmatter", () => {
    const source = mdx(
      "title: Button\ndescription: Dispara uma ação.\nsection: componentes\ngroup: contencao\norder: 2\ncomponent: Button",
    );
    expect(entryFromMdx("pt-BR/componentes/button.mdx", source)).toEqual({
      locale: "pt-BR",
      slug: "componentes/button",
      title: "Button",
      description: "Dispara uma ação.",
      section: "componentes",
      group: "contencao",
      order: 2,
      component: "Button",
    });
  });

  it("usa `order` 0 quando o frontmatter não diz", () => {
    const source = mdx("title: Cor\ndescription: Os papéis de cor.\nsection: estilos");
    expect(entryFromMdx("pt-BR/estilos/cor.mdx", source).order).toBe(0);
  });

  it("recusa seção fora da lista, dizendo o arquivo e as opções", () => {
    const source = mdx("title: Cor\ndescription: x\nsection: fundamentos");
    expect(() => entryFromMdx("pt-BR/estilos/cor.mdx", source)).toThrow(
      /pt-BR\/estilos\/cor\.mdx.*section.*comecar/s,
    );
  });

  it("recusa página de Componentes sem categoria", () => {
    const source = mdx("title: Button\ndescription: x\nsection: componentes");
    expect(() => entryFromMdx("pt-BR/componentes/button.mdx", source)).toThrow(/group/);
  });

  it("aceita a página de entrada de Componentes (`componentes.mdx`) sem categoria", () => {
    const source = mdx("title: Todos os componentes\ndescription: x\nsection: componentes");
    const entry = entryFromMdx("pt-BR/componentes.mdx", source);
    expect(entry.slug).toBe("componentes");
    expect(entry.group).toBeUndefined();
  });

  it("aceita `group: receitas` em Começar", () => {
    const source = mdx("title: Lista com busca\ndescription: x\nsection: comecar\ngroup: receitas");
    expect(entryFromMdx("pt-BR/comecar/lista-com-busca.mdx", source).group).toBe("receitas");
  });

  it("recusa `group: receitas` fora de Começar, dizendo onde vale", () => {
    const source = mdx("title: Temas\ndescription: x\nsection: conceitos\ngroup: receitas");
    expect(() => entryFromMdx("pt-BR/conceitos/temas.mdx", source)).toThrow(
      /pt-BR\/conceitos\/temas\.mdx.*group.*comecar/s,
    );
  });

  it("lista os exemplos do `exampleRef` da página, para a casca carregá-los antes", () => {
    const source = `${mdx("title: Lista\ndescription: x\nsection: comecar")}\n<DocExample title="Lista" example={exampleRef("pedidos-lista", { "lista.tsx": lista })} />\n`;
    expect(entryFromMdx("pt-BR/comecar/lista.mdx", source).examples).toEqual(["pedidos-lista"]);
    const plain = mdx("title: Cor\ndescription: x\nsection: estilos");
    expect(entryFromMdx("pt-BR/estilos/cor.mdx", plain)).not.toHaveProperty("examples");
  });

  it("ignora o `exampleRef` mostrado numa cerca de código ou na prosa", () => {
    const source = [
      mdx("title: Exemplos\ndescription: x\nsection: comecar"),
      'Chame `exampleRef("inline-x", {})` na página.',
      "",
      "```tsx",
      '<DocExample title="Lista" example={exampleRef("cerca-lista", { "lista.tsx": lista })} />',
      "```",
      "",
      '<DocExample title="Lista" example={exampleRef("pedidos-lista", { "lista.tsx": lista })} />',
      "",
    ].join("\n");
    expect(entryFromMdx("pt-BR/comecar/exemplos.mdx", source).examples).toEqual(["pedidos-lista"]);
  });

  it("diz o arquivo quando o MDX com `exampleRef` não abre", () => {
    const source = `${mdx("title: Lista\ndescription: x\nsection: comecar")}\n<DocExample example={exampleRef("pedidos-lista", {})}\n`;
    expect(() => entryFromMdx("pt-BR/comecar/lista.mdx", source)).toThrow(
      /^content\/pt-BR\/comecar\/lista\.mdx: o MDX não abre/,
    );
  });

  it("não lê o MDX que não cita `exampleRef`: o build do MDX acusa o erro dele", () => {
    const source = `${mdx("title: Cor\ndescription: x\nsection: estilos")}\n<Quebrado\n`;
    expect(entryFromMdx("pt-BR/estilos/cor.mdx", source)).not.toHaveProperty("examples");
  });

  it("recusa arquivo sem frontmatter ou sem título", () => {
    expect(() => entryFromMdx("pt-BR/comecar/x.mdx", "# Só texto\n")).toThrow(/frontmatter/);
    expect(() => entryFromMdx("pt-BR/comecar/x.mdx", mdx("section: comecar"))).toThrow(/title/);
  });
});

describe("docExampleIds", () => {
  it("acha o id literal de cada <DocExample>, sem repetir; o não literal fica de fora", () => {
    const source = [
      '<DocExample title="Lista" example={exampleRef("pedidos-lista", { "lista.tsx": lista }, "app")} />',
      "",
      "<DocExample title=\"Filtro\" example={exampleRef('pedidos-filtro', {})} />",
      "",
      '<DocExample title="Lista de novo" example={exampleRef("pedidos-lista", {})} />',
      "",
      '<DocExample title="Sem literal" example={exampleRef(id, {})} />',
      "",
    ].join("\n");
    expect(docExampleIds(source)).toEqual(["pedidos-lista", "pedidos-filtro"]);
  });
});

describe("assertExamplesExist", () => {
  const page = (examples: string[]): SourcePage => ({
    file: "pt-BR/comecar/lista.mdx",
    kind: "mdx",
    entry: {
      locale: "pt-BR",
      slug: "comecar/lista",
      title: "Lista",
      description: "x",
      section: "comecar",
      order: 0,
      examples,
    },
  });

  it("aceita exemplos que têm arquivo", () => {
    expect(() => assertExamplesExist([page(["pedidos-lista"])], ["pedidos-lista"])).not.toThrow();
  });

  it("lança dizendo a página, o id e o arquivo a criar", () => {
    expect(() => assertExamplesExist([page(["pedidos-filtro"])], ["pedidos-lista"])).toThrow(
      /comecar\/lista\.mdx.*pedidos-filtro.*examples\/<slug>\/<nome>\.example\.tsx/,
    );
  });
});

const docSource = (fields: string, thumbnail = '  thumbnail: <Chip label="Pago" />,') =>
  `import { Chip } from "@geminexus/reactify";\nimport { defineComponentDoc } from "../../../app/doc/define";\n\nexport default defineComponentDoc({\n${fields}\n${thumbnail}\n  usage: { component: Chip, controls: [] },\n});\n`;

describe("entryFromDoc", () => {
  it("recusa página de componente sem `thumbnail`, dizendo o arquivo e o que fazer", () => {
    const source = docSource(
      '  name: "Chip",\n  slug: "chip",\n  category: "contencao",\n  summary: "x",',
      "",
    );
    expect(() => entryFromDoc("pt-BR/componentes/chip.doc.tsx", source)).toThrow(
      /content\/pt-BR\/componentes\/chip\.doc\.tsx: falta `thumbnail`.*Todos os componentes/s,
    );
  });

  it("tira a entrada do menu dos campos literais do `defineComponentDoc`", () => {
    const source = docSource(
      '  name: "Chip",\n  slug: "chip",\n  category: "contencao",\n  summary: "Marca um `status` curto.",',
    );
    expect(entryFromDoc("pt-BR/componentes/chip.doc.tsx", source)).toEqual({
      locale: "pt-BR",
      slug: "componentes/chip",
      title: "Chip",
      description: "Marca um `status` curto.",
      section: "componentes",
      group: "contencao",
      order: 0,
      component: "Chip",
    });
  });

  it("recusa campo que não é texto literal, dizendo o arquivo e o campo", () => {
    const source = docSource(
      '  name: "Chip",\n  slug: "chip",\n  category: "contencao",\n  summary: resumo,',
    );
    expect(() => entryFromDoc("pt-BR/componentes/chip.doc.ts", source)).toThrow(
      /pt-BR\/componentes\/chip\.doc\.ts.*summary/s,
    );
  });

  it("recusa fato da API no `summary`, que o menu lê sem a API", () => {
    const source = docSource(
      '  name: "Chip",\n  slug: "chip",\n  category: "contencao",\n  summary: \'Padrão <ApiDefault of="Chip.color" />.\',',
    );
    expect(() => entryFromDoc("pt-BR/componentes/chip.doc.tsx", source)).toThrow(
      /chip\.doc\.tsx: `summary` não aceita <ApiDefault>/,
    );
  });

  it("lê o `title` da família e cobre o nome de cada membro", () => {
    const source = docSource(
      '  name: "TextField",\n  title: "Campos de texto",\n  slug: "campos-de-texto",\n  category: "formulario",\n  summary: "Texto curto e longo.",\n  members: [{ name: "TextareaField", text: "Texto longo.", example: textarea }],',
    );
    const entry = entryFromDoc("pt-BR/componentes/campos-de-texto.doc.tsx", source);
    expect(entry.title).toBe("Campos de texto");
    expect(entry.component).toBe("TextField");
    expect(entry.covers).toEqual(["TextareaField"]);
  });

  it("recusa membro com `name` que não é texto literal", () => {
    const source = docSource(
      '  name: "TextField",\n  slug: "campos-de-texto",\n  category: "formulario",\n  summary: "x",\n  members: [{ name: nome, text: "x", example: textarea }],',
    );
    expect(() => entryFromDoc("pt-BR/componentes/campos-de-texto.doc.tsx", source)).toThrow(
      /members.*deve ser texto literal/s,
    );
  });

  it("recusa slug diferente do nome do arquivo e categoria fora da lista", () => {
    const wrongSlug = docSource(
      '  name: "Chip",\n  slug: "chips",\n  category: "contencao",\n  summary: "x",',
    );
    expect(() => entryFromDoc("pt-BR/componentes/chip.doc.ts", wrongSlug)).toThrow(/slug/);
    const wrongGroup = docSource(
      '  name: "Chip",\n  slug: "chip",\n  category: "botoes",\n  summary: "x",',
    );
    expect(() => entryFromDoc("pt-BR/componentes/chip.doc.ts", wrongGroup)).toThrow(/category/);
  });

  it("recusa `.doc` fora de `<idioma>/componentes/` e de `<idioma>/primitivos/`", () => {
    const source = docSource(
      '  name: "Chip",\n  slug: "chip",\n  category: "contencao",\n  summary: "x",',
    );
    expect(() => entryFromDoc("pt-BR/estilos/chip.doc.ts", source)).toThrow(/componentes/);
  });

  it("recusa arquivo sem `defineComponentDoc`", () => {
    expect(() => entryFromDoc("pt-BR/componentes/chip.doc.ts", "export default {};")).toThrow(
      /defineComponentDoc/,
    );
  });

  const familySource = (fields: string) =>
    `import { definePrimitiveFamily } from "../../../app/doc/primitive-family";\n\nexport default definePrimitiveFamily({\n${fields}\n  sections: [],\n});\n`;

  it("tira a entrada de uma família de primitivos (`primitivos/<slug>.doc.ts`)", () => {
    const source = familySource(
      '  name: "Entradas",\n  slug: "entradas",\n  summary: "Os campos crus.",',
    );
    expect(entryFromDoc("pt-BR/primitivos/entradas.doc.tsx", source)).toEqual({
      locale: "pt-BR",
      slug: "primitivos/entradas",
      title: "Entradas",
      description: "Os campos crus.",
      section: "primitivos",
      order: 0,
    });
  });

  it("recusa a família em `componentes/` e o componente em `primitivos/`", () => {
    const family = familySource('  name: "Entradas",\n  slug: "entradas",\n  summary: "x",');
    expect(() => entryFromDoc("pt-BR/componentes/entradas.doc.ts", family)).toThrow(
      /defineComponentDoc/,
    );
    const component = docSource(
      '  name: "Chip",\n  slug: "chip",\n  category: "contencao",\n  summary: "x",',
    );
    expect(() => entryFromDoc("pt-BR/primitivos/chip.doc.ts", component)).toThrow(
      /definePrimitiveFamily/,
    );
  });
});

describe("pageFromDoc", () => {
  const fields =
    '  name: "AppShell",\n  slug: "app-shell",\n  category: "casca",\n  summary: "x",\n  thumbnail: <Casca />,';
  const withUsage = (usage: string) =>
    `import { defineComponentDoc } from "../../../app/doc/define";\n\nexport default defineComponentDoc({\n${fields}\n  usage: ${usage},\n});\n`;
  const file = "pt-BR/componentes/app-shell.doc.tsx";

  it('marca a página cujo Uso desenha a casca (`usage.layout: "app"`), que vai ao iframe', () => {
    const app = pageFromDoc(file, withUsage('{ component: Casca, controls: [], layout: "app" }'));
    expect(app.usageFrame).toBe(true);
    expect(app.entry.component).toBe("AppShell");
    const plain = pageFromDoc(file, withUsage("{ component: Casca, controls: [] }"));
    expect(plain.usageFrame).toBeUndefined();
  });

  it("recusa `usage.layout` que não é texto literal, dizendo o arquivo", () => {
    expect(() =>
      pageFromDoc(file, withUsage("{ component: Casca, controls: [], layout: modo }")),
    ).toThrow(/app-shell\.doc\.tsx.*usage\.layout.*texto literal/);
  });

  it("recusa `usage` que não é objeto literal, em vez de calar o iframe", () => {
    expect(() => pageFromDoc(file, withUsage("usoDaCasca"))).toThrow(
      /app-shell\.doc\.tsx.*`usage` deve ser um objeto literal/,
    );
  });
});

describe("usageFrameSlugs", () => {
  const at = (file: string, usageFrame?: boolean): SourcePage => ({
    file,
    kind: "doc",
    usageFrame,
    entry: {
      locale: file.split("/")[0],
      slug: `componentes/${file.split("/")[2].replace(".doc.tsx", "")}`,
      title: "x",
      description: "x",
      section: "componentes",
      order: 0,
    },
  });

  it("dá o slug de cada página cujo Uso vai ao iframe, sem repetir entre idiomas", () => {
    expect(
      usageFrameSlugs([
        at("pt-BR/componentes/app-shell.doc.tsx", true),
        at("en/componentes/app-shell.doc.tsx", true),
        at("pt-BR/componentes/drawer.doc.tsx", true),
        at("pt-BR/componentes/button.doc.tsx"),
      ]),
    ).toEqual(["app-shell", "drawer"]);
  });
});

describe("assertUniqueSlugs", () => {
  const at = (file: string, kind: "mdx" | "doc"): SourcePage => ({
    file,
    kind,
    entry: {
      locale: file.split("/")[0],
      slug: file.replace(/^[^/]+\//, "").replace(/\.(mdx|doc\.tsx?)$/, ""),
      title: "x",
      description: "x",
      section: "componentes",
      order: 0,
    },
  });

  it("recusa `.mdx` e `.doc` com o mesmo slug no mesmo idioma, citando os dois", () => {
    expect(() =>
      assertUniqueSlugs([
        at("pt-BR/componentes/chip.mdx", "mdx"),
        at("pt-BR/componentes/chip.doc.tsx", "doc"),
      ]),
    ).toThrow(/chip\.mdx.*chip\.doc\.tsx|chip\.doc\.tsx.*chip\.mdx/);
  });

  it("aceita o mesmo slug em idiomas diferentes", () => {
    expect(() =>
      assertUniqueSlugs([
        at("pt-BR/componentes/chip.doc.tsx", "doc"),
        at("en/componentes/chip.doc.tsx", "doc"),
      ]),
    ).not.toThrow();
  });
});

describe("exampleIds", () => {
  it("dá o id de cada `*.example.tsx` pela pasta e pelo nome", () => {
    expect(
      exampleIds([
        "button/acoes-do-pedido.example.tsx",
        "button/pedido.ts",
        "chip/status.example.tsx",
      ]),
    ).toEqual(["button-acoes-do-pedido", "chip-status"]);
  });

  it("recusa dois arquivos que dão o mesmo id", () => {
    expect(() =>
      exampleIds(["chip-group/filtro.example.tsx", "chip/group-filtro.example.tsx"]),
    ).toThrow(/chip-group-filtro/);
  });
});

describe("pageRoutes", () => {
  const page = (locale: string, slug: string): SourcePage => ({
    file: `${locale}/${slug}.mdx`,
    kind: "mdx",
    entry: { locale, slug, title: slug, description: "", section: "comecar", order: 0 },
  });

  it("dá uma rota por página, no endereço do idioma", () => {
    expect(pageRoutes([page("pt-BR", "comecar/instalacao")], ["pt-BR"])).toEqual([
      {
        id: "pt-BR:comecar/instalacao",
        path: "/comecar/instalacao",
        file: "pt-BR/comecar/instalacao.mdx",
      },
    ]);
  });

  it("serve a página do pt-BR no prefixo de outro idioma ativo que não a traduziu", () => {
    const pages = [
      page("pt-BR", "comecar/instalacao"),
      page("pt-BR", "comecar/temas"),
      page("en", "comecar/temas"),
    ];
    expect(pageRoutes(pages, ["pt-BR", "en"]).map((route) => [route.path, route.file])).toEqual([
      ["/comecar/instalacao", "pt-BR/comecar/instalacao.mdx"],
      ["/comecar/temas", "pt-BR/comecar/temas.mdx"],
      ["/en/comecar/temas", "en/comecar/temas.mdx"],
      ["/en/comecar/instalacao", "pt-BR/comecar/instalacao.mdx"],
    ]);
  });

  it("ignora o conteúdo de um idioma que não está ativo", () => {
    const pages = [page("pt-BR", "comecar/temas"), page("en", "comecar/temas")];
    expect(pageRoutes(pages, ["pt-BR"]).map((route) => route.path)).toEqual(["/comecar/temas"]);
  });
});

describe("routeSignature", () => {
  const page = (slug: string, usageFrame?: boolean): SourcePage => ({
    file: `pt-BR/componentes/${slug}.doc.tsx`,
    kind: "doc",
    entry: { slug, title: slug, section: "componentes", order: 0 } as SourcePage["entry"],
    ...(usageFrame ? { usageFrame } : {}),
  });

  // No dev, a página que ganha `usage.layout: "app"` depois de subir dava
  // 404 no `/_uso/<slug>`: a lista pré-renderizada do servidor era a da partida.
  it("muda quando uma página ganha o Uso de casca", () => {
    expect(routeSignature([page("tabela")])).not.toBe(routeSignature([page("tabela", true)]));
  });

  it("não muda com o texto da página (só o endereço e o Uso de casca contam)", () => {
    const edited = { ...page("tabela"), entry: { ...page("tabela").entry, title: "Outra" } };
    expect(routeSignature([page("tabela")])).toBe(routeSignature([edited]));
  });
});
