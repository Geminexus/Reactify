import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Footer, footerParts, footerStates } from "./footer";

describePieceContract({
  name: "Footer",
  slot: "footer",
  parts: footerParts,
  states: footerStates,
  subpieceSlots: ["container"],
  render: (probe) => (
    <Footer
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      brand={<span>Loja Aurora</span>}
      brandHref="/"
      description="Pedidos, estoque e faturas num só lugar."
      columns={[
        {
          title: "Produto",
          links: [
            { label: "Preços", href: "/precos", badge: <span>Novo</span> },
            { label: "Status", href: "https://status.example.com" },
          ],
        },
      ]}
      social={[{ label: "Instagram da Loja Aurora", href: "https://instagram.com", icon: <svg /> }]}
      copyright="© 2026 Loja Aurora"
      legal={[{ label: "Privacidade", href: "/privacidade" }]}
      actions={<button type="button">Tema</button>}
    >
      <input aria-label="E-mail" />
    </Footer>
  ),
});
