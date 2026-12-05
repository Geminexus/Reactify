import { Fragment, type ReactNode } from "react";
import { Link } from "react-router";

// O Markdown curto dos docs de componente (frase, texto de seção, notas):
// `código`, **negrito** e [link](/caminho). O texto corrido longo fica no MDX.
const INLINE = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

const linkClass =
  "rounded-xs font-medium text-primary-outline underline decoration-primary-outline/40 underline-offset-3 hover:decoration-primary-outline focus-visible:focus-outline";

function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const at = match.index;
    if (at > last) nodes.push(<Fragment key={last}>{text.slice(last, at)}</Fragment>);
    const [, code, bold, label, href] = match;
    if (code !== undefined) {
      nodes.push(
        <code key={at} className="rounded-xs bg-muted px-1 py-px font-mono text-[0.875em]">
          {code}
        </code>,
      );
    } else if (bold !== undefined) {
      nodes.push(
        <strong key={at} className="font-semibold">
          {bold}
        </strong>,
      );
    } else if (href.startsWith("/") && !href.startsWith("//")) {
      nodes.push(
        <Link key={at} to={href} className={linkClass}>
          {label}
        </Link>,
      );
    } else {
      nodes.push(
        <a key={at} href={href} className={linkClass}>
          {label}
        </a>,
      );
    }
    last = at + match[0].length;
  }
  if (last < text.length) nodes.push(<Fragment key={last}>{text.slice(last)}</Fragment>);
  return nodes;
}

/** Markdown em linha: `código`, **negrito** e [link](/caminho). */
export function InlineMarkdown({ text }: { text: string }) {
  return <>{inline(text)}</>;
}

/** Markdown em blocos: parágrafos (linha em branco) e listas com `- `. */
export function MarkdownBlocks({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className={className}>
      {blocks.map((block, index) => {
        const lines = block.split("\n").map((line) => line.trim());
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index} className="my-2 flex list-disc flex-col gap-1 ps-5">
              {lines.map((line, at) => (
                <li key={at}>{inline(line.slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="my-2 max-w-[68ch]">
            {inline(lines.join(" "))}
          </p>
        );
      })}
    </div>
  );
}

/** O texto sem as marcas de Markdown em linha (para `<meta>` e título). */
export function plainText(text: string): string {
  return text.replace(INLINE, (_, code, bold, label) => code ?? bold ?? label);
}
