import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { Link } from "react-router";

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

/**
 * Os elementos do texto corrido das páginas MDX, com a tipografia do kit
 * (tokens de texto e cor). Peças ricas (bloco de código, moldura de
 * exemplo) entram nas tasks das páginas.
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
  pre: (props) => (
    <pre
      className="my-4 overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-meta [&_code]:bg-transparent [&_code]:p-0"
      {...props}
    />
  ),
  blockquote: (props) => (
    <blockquote className="my-4 border-s-2 border-border ps-4 text-muted-foreground" {...props} />
  ),
};
