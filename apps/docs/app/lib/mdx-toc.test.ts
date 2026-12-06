import type { Root } from "hast";
import { describe, expect, it } from "vitest";

import { collectToc } from "./mdx-toc";

const heading = (tagName: "h2" | "h3", id: string, text: string) => ({
  type: "element" as const,
  tagName,
  properties: { id },
  children: [{ type: "text" as const, value: text }],
});

const docExample = (title: string) => ({
  type: "mdxJsxFlowElement",
  name: "DocExample",
  attributes: [{ type: "mdxJsxAttribute", name: "title", value: title }],
  children: [],
});

describe("collectToc", () => {
  it("põe o título de cada <DocExample> no sumário como h3, na ordem, com âncora própria", () => {
    const example = docExample("Lista de pedidos");
    const repeated = docExample("Lista de pedidos");
    const tree = {
      type: "root",
      children: [heading("h2", "monte-a-lista", "Monte a lista"), example, repeated],
    } as unknown as Root;
    expect(collectToc(tree)).toEqual([
      { id: "monte-a-lista", title: "Monte a lista", level: 2 },
      { id: "lista-de-pedidos", title: "Lista de pedidos", level: 3 },
      { id: "lista-de-pedidos-1", title: "Lista de pedidos", level: 3 },
    ]);
    // O id vai ao componente, que o põe no `h3`.
    expect(example.attributes).toContainEqual({
      type: "mdxJsxAttribute",
      name: "id",
      value: "lista-de-pedidos",
    });
  });

  it("reserva a âncora escrita à mão num <DocExample> que vem depois", () => {
    const own = docExample("Pedidos");
    own.attributes.push({ type: "mdxJsxAttribute", name: "id", value: "pedidos" });
    const tree = { type: "root", children: [docExample("Pedidos"), own] } as unknown as Root;
    expect(collectToc(tree).map((item) => item.id)).toEqual(["pedidos-1", "pedidos"]);
  });

  it("lança quando dois <DocExample> escrevem à mão o mesmo `id`", () => {
    const first = docExample("Pedidos");
    first.attributes.push({ type: "mdxJsxAttribute", name: "id", value: "pedidos" });
    const second = docExample("Pedidos atrasados");
    second.attributes.push({ type: "mdxJsxAttribute", name: "id", value: "pedidos" });
    const tree = { type: "root", children: [first, second] } as unknown as Root;
    expect(() => collectToc(tree)).toThrow(/Pedidos atrasados.*id="pedidos".*title="Pedidos"/);
  });

  it("no id repetido, cita o exemplo sem título literal sem `[object Object]`", () => {
    const first = docExample("Pedidos");
    first.attributes.push({ type: "mdxJsxAttribute", name: "id", value: "pedidos" });
    const second = {
      ...docExample("x"),
      attributes: [
        {
          type: "mdxJsxAttribute",
          name: "title",
          value: { type: "mdxJsxAttributeValueExpression" },
        },
        { type: "mdxJsxAttribute", name: "id", value: "pedidos" },
      ],
    };
    const tree = { type: "root", children: [first, second] } as unknown as Root;
    expect(() => collectToc(tree)).toThrow(/sem título literal.*id="pedidos"/);
    expect(() => collectToc(tree)).not.toThrow(/object Object/);
  });

  it("lança quando o `id` do <DocExample> não é texto literal", () => {
    const example = docExample("Pedidos");
    example.attributes.push({
      type: "mdxJsxAttribute",
      name: "id",
      value: { type: "mdxJsxAttributeValueExpression", value: '"pedidos"' },
    } as never);
    const tree = { type: "root", children: [example] } as unknown as Root;
    expect(() => collectToc(tree)).toThrow(/DocExample.*id="…"/);
  });

  it("lança quando o <DocExample> está no meio de um parágrafo", () => {
    const inline = { ...docExample("Pedidos"), type: "mdxJsxTextElement" };
    const tree = {
      type: "root",
      children: [{ type: "element", tagName: "p", properties: {}, children: [inline] }],
    } as unknown as Root;
    expect(() => collectToc(tree)).toThrow(/DocExample.*bloco/);
  });

  it("não repete a âncora de um título que já existe na página", () => {
    const tree = {
      type: "root",
      children: [heading("h2", "pedidos", "Pedidos"), docExample("Pedidos")],
    } as unknown as Root;
    expect(collectToc(tree).map((item) => item.id)).toEqual(["pedidos", "pedidos-1"]);
  });
});
