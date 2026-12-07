import { describe, expect, it } from "vitest";

import { jsxCode, toJsx } from "./to-jsx";

describe("toJsx", () => {
  it("omite a prop igual ao padrão e a que ficou sem valor", () => {
    expect(
      toJsx(
        "Button",
        { variant: "outlined", color: "primary", size: undefined },
        { variant: "outlined" },
      ),
    ).toBe('<Button color="primary" />');
  });

  it("escreve só o nome para `true` e omite `false` sem padrão", () => {
    expect(toJsx("Button", { loading: true, block: false }, {})).toBe("<Button loading />");
  });

  it("escreve `false` entre chaves quando o padrão é `true`", () => {
    expect(toJsx("Dialog", { modal: false }, { modal: true })).toBe("<Dialog modal={false} />");
  });

  it("põe string entre aspas, número entre chaves e JSX entre chaves", () => {
    expect(
      toJsx(
        "Chip",
        { label: "Pago", max: 3, prependIcon: jsxCode("<CheckIcon aria-hidden />") },
        {},
      ),
    ).toBe('<Chip label="Pago" max={3} prependIcon={<CheckIcon aria-hidden />} />');
  });

  it("texto fixo de `codeProps` vira atributo com aspas, não string entre chaves", () => {
    expect(toJsx("Alert", { title: jsxCode('"Pedidos"') }, {})).toBe('<Alert title="Pedidos" />');
    expect(toJsx("Alert", { title: jsxCode('"O \\"x\\""') }, {})).toBe(
      '<Alert title={"O \\"x\\""} />',
    );
  });

  it("usa a string do JS quando o texto tem aspas ou quebra de linha", () => {
    expect(toJsx("Alert", { title: 'O "pedido" saiu' }, {})).toBe(
      '<Alert title={"O \\"pedido\\" saiu"} />',
    );
  });

  it("texto com `&` fica entre chaves, porque o atributo JSX decodificaria a entidade", () => {
    expect(toJsx("Alert", { title: "Preço &amp; prazo" }, {})).toBe(
      '<Alert title={"Preço &amp; prazo"} />',
    );
    expect(toJsx("Alert", { title: jsxCode('"Preço &amp; prazo"') }, {})).toBe(
      '<Alert title={"Preço &amp; prazo"} />',
    );
  });

  it("põe o children entre as tags, numa linha própria", () => {
    expect(toJsx("Button", { variant: "flat" }, {}, "Aprovar pedido")).toBe(
      '<Button variant="flat">\n  Aprovar pedido\n</Button>',
    );
  });

  it("quebra as props em linhas quando a abertura passa de 80 colunas", () => {
    expect(
      toJsx(
        "Button",
        {
          variant: "flat",
          color: "destructive",
          prependIcon: jsxCode("<TrashIcon aria-hidden />"),
          disabled: "Pedido já faturado",
        },
        {},
        "Excluir",
      ),
    ).toBe(
      [
        "<Button",
        '  variant="flat"',
        '  color="destructive"',
        "  prependIcon={<TrashIcon aria-hidden />}",
        '  disabled="Pedido já faturado"',
        ">",
        "  Excluir",
        "</Button>",
      ].join("\n"),
    );
  });
});
