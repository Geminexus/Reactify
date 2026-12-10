import type { RefObject } from "react";
import { describePieceContract } from "../../../test/piece-contract";
import { CodeBlock, codeBlockParts, codeBlockStates } from "./code-block";

describePieceContract({
  name: "CodeBlock",
  slot: "code-block",
  parts: codeBlockParts,
  states: codeBlockStates,
  // `data-variant` e `data-size` são chaves do primitivo (o variante do kit é fixo).
  internalAttrs: ["data-variant", "data-size"],
  // O `<code>` e o conteúdo da linha são molduras do primitivo, sem classe própria.
  internalSlots: ["code-block-code", "code-block-line-content"],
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
