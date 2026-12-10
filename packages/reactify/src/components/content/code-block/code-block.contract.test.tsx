import type { RefObject } from "react";
import { describePieceContract } from "../../../test/piece-contract";
import { CodeBlock, codeBlockParts } from "./code-block";

describePieceContract({
  name: "CodeBlock",
  slot: "code-block",
  parts: codeBlockParts,
  // `data-variant` e `data-size` são chaves do primitivo (o variante do kit é fixo);
  // `data-copied`, `data-wrap` e `data-numbered` marcam o estado dentro do bloco.
  internalAttrs: ["data-variant", "data-size", "data-copied", "data-wrap", "data-numbered"],
  // O `<code>` e o conteúdo da linha são molduras do primitivo, sem classe própria.
  internalSlots: ["code-block-code", "code-block-line-content"],
  // O botão de copiar é o `Button` do kit: a guarda dele o cobre.
  subpieceSlots: ["button"],
  render: (probe) => (
    <CodeBlock
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement>}
      title="pedido.ts"
      language="ts"
      code={"const total = 42;\nconsole.log(total);"}
      lineNumbers
      wrap
      actions={<button type="button">Baixar</button>}
    />
  ),
  extra: [() => <CodeBlock code="echo ok" language="bash" />],
});
