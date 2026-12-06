import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@geminexus/reactify/primitives";

const code = `const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);`;

export default function TotalDiff() {
  return (
    <CodeBlock className="w-full max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>total-do-pedido.ts</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        <CodeBlockLine variant="removed">
          {"const total = items.reduce((sum, item) => sum + item.price, 0);"}
        </CodeBlockLine>
        <CodeBlockLine variant="added">{code}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  );
}
