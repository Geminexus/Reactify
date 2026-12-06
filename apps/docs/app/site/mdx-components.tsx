import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { Link } from "react-router";

import { codeFence } from "../lib/code-fence";
import { CodeView } from "../page/code-view";

// Título com âncora: a rolagem para no título, abaixo da barra do topo.
const anchored = "scroll-mt-24";

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  const className =
    "font-medium text-primary-outline underline decoration-primary-outline/40 underline-offset-3 hover:decoration-primary-outline focus-visible:focus-outline rounded-xs";
  // Página do site: o `Link` do router (soma o `basename` e não recarrega).
  // `//host/...` é endereço de outro site (protocolo relativo).
  if (href.startsWith("/") && !href.startsWith("//"))
    return <Link to={href} className={className} {...props} />;
  return <a href={href} className={className} {...props} />;
}

// O bloco de código da cerca (```tsx) no `CodeView` das páginas de
// componente: realce e copiar. Um `pre` escrito à mão, sem o `code` de
// texto, fica como veio.
function Pre({ children, ...props }: ComponentProps<"pre">) {
  const fence = codeFence(children);
  if (fence) {
    return (
      <CodeView
        framed
        className="my-4"
        files={[{ source: fence.source, language: fence.language }]}
      />
    );
  }
  return (
    <pre
      className="my-4 overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-meta [&_code]:bg-transparent [&_code]:p-0"
      {...props}
    >
      {children}
    </pre>
  );
}

/**
 * Os elementos do texto corrido das páginas MDX, com a tipografia do kit
 * (tokens de texto e cor) e o bloco de código com realce e copiar. O
 * exemplo vivo é o `DocExample` (`./doc-example`), importado pela página.
 */
export const mdxComponents: MDXComponents = {
  h2: (props) => (
    <h2 className={`${anchored} mt-12 mb-3 text-heading text-foreground first:mt-0`} {...props} />
  ),
  h3: (props) => (
    <h3 className={`${anchored} mt-8 mb-2 text-title text-foreground first:mt-0`} {...props} />
  ),
  p: (props) => <p className="my-3 max-w-[68ch] text-body text-foreground" {...props} />,
  a: Anchor,
  ul: (props) => <ul className="my-3 flex list-disc flex-col gap-1 ps-6 text-body" {...props} />,
  ol: (props) => <ol className="my-3 flex list-decimal flex-col gap-1 ps-6 text-body" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  code: (props) => (
    <code className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[0.875em]" {...props} />
  ),
  pre: Pre,
  // A tabela rola dentro da moldura quando não cabe (celular), sem empurrar a página.
  table: (props) => (
    <div className="my-4 overflow-x-auto rounded-lg border border-border">
      <table
        className="w-full border-collapse text-ui [&_tbody_tr]:border-t [&_tbody_tr]:border-border"
        {...props}
      />
    </div>
  ),
  thead: (props) => <thead className="bg-muted text-meta text-muted-foreground" {...props} />,
  th: (props) => <th scope="col" className="px-3 py-2 text-start font-medium" {...props} />,
  td: (props) => <td className="px-3 py-2 align-top" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-4 border-s-2 border-border ps-4 text-muted-foreground" {...props} />
  ),
};
