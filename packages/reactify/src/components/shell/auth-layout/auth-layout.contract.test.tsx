import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { AuthLayout, authLayoutParts, authLayoutStates } from "./auth-layout";

describePieceContract({
  name: "AuthLayout",
  slot: "auth-layout",
  parts: authLayoutParts,
  states: authLayoutStates,
  render: (probe) => (
    <AuthLayout
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      brand="Loja Aurora"
      title="Entrar"
      description="Acesse o painel de pedidos."
      footer="Não tem conta? Criar uma"
      legal="Ao entrar, você aceita os termos de uso."
      actions={<button type="button">Tema</button>}
      aside={<p>Pedidos, estoque e faturas num só lugar.</p>}
      backdrop="grid"
    >
      <button type="button">Entrar</button>
    </AuthLayout>
  ),
});
