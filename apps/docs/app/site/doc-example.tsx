import { LoadedExample } from "../doc/component-doc-page";
import type { ExampleRef } from "../doc/define";
import { Example } from "../page/example";

export interface DocExampleProps {
  /** O exemplo, montado com `exampleRef` (o id em texto literal: o `.md` o lê sem executar o MDX). */
  example: ExampleRef;
  /** Nome do exemplo: a legenda, a barra e o `iframe`; no `.md`, o título `###`. */
  title: string;
}

/**
 * Exemplo em moldura dentro do MDX: o mesmo `Example` das páginas de
 * componente (barra com tema, largura, código, copiar e restaurar), com o
 * título na legenda. No `.md` da página, vira `### <title>` e o fonte.
 *
 * @example
 * import { exampleRef } from "../../../app/doc/define";
 * import { DocExample } from "../../../app/site/doc-example";
 * import lista from "../../../examples/primeira-tela/lista.example.tsx?raw";
 * <DocExample title="Lista de pedidos" example={exampleRef("primeira-tela-lista", { "lista.tsx": lista }, "app")} />
 */
export function DocExample({ example, title }: DocExampleProps) {
  return (
    <figure className="my-6">
      <figcaption className="mb-2 text-body font-semibold text-foreground">{title}</figcaption>
      <Example
        id={example.id}
        title={title}
        files={example.files}
        layout={example.layout}
        width={example.width}
      >
        <LoadedExample example={example} />
      </Example>
    </figure>
  );
}
