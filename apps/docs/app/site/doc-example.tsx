import type { ExampleRef } from "../doc/define";
import { LoadedExample } from "../doc/loaded-example";
import { Example } from "../page/example";

export interface DocExampleProps {
  /** O exemplo, montado com `exampleRef` (o id em texto literal: o `.md` o lê sem executar o MDX). */
  example: ExampleRef;
  /** Nome do exemplo: o `h3` (no sumário), a barra e o `iframe`; no `.md`, o título `###`. */
  title: string;
  /**
   * A âncora do `h3`. O plugin do sumário (`collectToc`) a põe a partir do
   * `title`, sem repetir as da página; escreva-a só para fixar outra.
   */
  id?: string;
}

/**
 * Exemplo em moldura dentro do MDX: um `h3` com âncora e entrada no sumário e
 * o mesmo `Example` das páginas de componente (barra com tema, largura,
 * código, copiar e restaurar). No `.md` da página, vira `### <title>` e um
 * bloco por arquivo. A casca carrega o exemplo antes de desenhar a página
 * (`ContentEntry.examples`).
 *
 * @example
 * import { exampleRef } from "../../../app/doc/define";
 * import { DocExample } from "../../../app/site/doc-example";
 * import lista from "../../../examples/primeira-tela/lista.example.tsx?raw";
 * <DocExample title="Lista de pedidos" example={exampleRef("primeira-tela-lista", { "lista.tsx": lista }, "app")} />
 */
export function DocExample({ example, title, id }: DocExampleProps) {
  return (
    <section className="mt-8 first:mt-0">
      <h3 id={id} className="mb-3 scroll-mt-24 text-title text-foreground">
        {title}
      </h3>
      <Example
        id={example.id}
        title={title}
        files={example.files}
        layout={example.layout}
        appHeight={example.height}
        width={example.width}
      >
        <LoadedExample example={example} />
      </Example>
    </section>
  );
}
