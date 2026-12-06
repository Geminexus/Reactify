import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@geminexus/reactify/primitives";

const code = `const total = sum(items, (item) => item.price * item.qty);`;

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
          {"const total = sum(items, (item) => item.price);"}
        </CodeBlockLine>
        <CodeBlockLine variant="added">{code}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  );
}
