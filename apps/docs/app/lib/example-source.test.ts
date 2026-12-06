import { describe, expect, it } from "vitest";

import { exampleSource } from "./example-source";

const example = (imports: string) =>
  `${imports}\n\nexport default function AcoesDoPedido() {\n  return <Button>Imprimir</Button>;\n}\n`;

describe("exampleSource", () => {
  it("tira o `export default` do embrulho e mantém o resto", () => {
    expect(exampleSource(example('import { Button } from "@geminexus/reactify";'))).toBe(
      'import { Button } from "@geminexus/reactify";\n\nfunction AcoesDoPedido() {\n  return <Button>Imprimir</Button>;\n}',
    );
  });

  it("tira as marcações de região do código que o leitor copia", () => {
    const marked =
      'import { Button } from "@geminexus/reactify";\n\nexport default function A() {\n  // #region acao\n  return <Button>Imprimir</Button>;\n  // #endregion\n}\n';
    expect(exampleSource(marked)).toBe(
      'import { Button } from "@geminexus/reactify";\n\nfunction A() {\n  return <Button>Imprimir</Button>;\n}',
    );
  });

  it("mantém o `export default` de um arquivo que não é o exemplo (dados)", () => {
    const source = "const pedidos = [];\n\nexport default pedidos;\n";
    expect(exampleSource(source, { entry: false })).toBe(
      "const pedidos = [];\n\nexport default pedidos;",
    );
  });

  it("tira o `export default` solto no fim", () => {
    const source = "const Demo = () => null;\n\nexport default Demo;\n";
    expect(exampleSource(source)).toBe("const Demo = () => null;");
  });

  it("aceita pacote npm, a raiz do kit, os primitivos e arquivo da pasta do exemplo", () => {
    const imports = [
      'import { useState } from "react";',
      'import { CheckIcon } from "lucide-react";',
      'import { Button } from "@geminexus/reactify";',
      'import { Switch } from "@geminexus/reactify/primitives";',
      'import { pedido } from "./pedido";',
    ].join("\n");
    expect(() => exampleSource(example(imports))).not.toThrow();
  });

  it("recusa caminho relativo que sai da pasta do exemplo", () => {
    expect(() => exampleSource(example('import { pedidos } from "../fixtures/pedidos";'))).toThrow(
      /\.\.\/fixtures\/pedidos/,
    );
  });

  it("recusa import que aponta para dentro de packages/", () => {
    expect(() =>
      exampleSource(example('import { Button } from "./packages/reactify/src/index";')),
    ).toThrow(/packages\//);
  });

  it("recusa subcaminho interno do kit, que o leitor não consegue copiar", () => {
    expect(() =>
      exampleSource(
        example('import { Button } from "@geminexus/reactify/components/actions/button/button";'),
      ),
    ).toThrow(/@geminexus\/reactify"/);
  });

  it("confere também o `export … from` e o `import()` dinâmico", () => {
    expect(() => exampleSource('export { pedido } from "../pedido";')).toThrow(/\.\.\/pedido/);
    expect(() => exampleSource('const m = await import("../pedido");')).toThrow(/\.\.\/pedido/);
  });
});
