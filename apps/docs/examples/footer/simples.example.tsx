import { Footer } from "@geminexus/reactify";

import { social } from "./links";
import { Brand } from "./marca";

export default function SimpleFooter() {
  return (
    // No `simple`, os links das colunas viram uma linha só, sem os títulos.
    <Footer
      layout="simple"
      brand={<Brand />}
      brandHref="/"
      columns={[
        {
          title: "Links",
          links: [
            { label: "Recursos", href: "/recursos" },
            { label: "Preços", href: "/precos" },
            { label: "Ajuda", href: "/ajuda" },
            { label: "Privacidade", href: "/privacidade" },
          ],
        },
      ]}
      social={social.slice(0, 3)}
      copyright="© 2026 Balcão Sistemas"
    />
  );
}
