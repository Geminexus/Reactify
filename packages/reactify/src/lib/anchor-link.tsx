import type { LinkRenderer } from "./kit-provider";

/**
 * O `linkRenderer` padrão do kit, sem router: `<a href>` comum, que recarrega a
 * página. Interno: o `KitProvider` e o `Markdown` (fora de um provider) o usam.
 */
export const anchorLink: LinkRenderer = (href, children, props) => (
  <a href={href} {...props}>
    {children}
  </a>
);
