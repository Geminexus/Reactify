import type { RefObject } from "react";
import { TruckIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Card, cardParts, cardStates } from "./card";

describePieceContract({
  name: "Card",
  slot: "card",
  parts: cardParts,
  states: cardStates,
  // O link do título (`card-link`) é a âncora do `linkRenderer`, sem classe
  // própria; o botão do `onClick` (`card-button`) é o par dele.
  internalSlots: ["card-link", "card-button"],
  // A barra do carregando é o `Progress` do kit: a guarda dele a cobre.
  subpieceSlots: ["progress"],
  render: (probe) => (
    <Card
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement>}
      media={<div>Foto do produto</div>}
      title="Caneca 350 ml"
      subtitle="Cerâmica branca"
      href="/produtos/caneca"
      prependIcon={<TruckIcon aria-hidden />}
      headerActions={<button type="button">Editar</button>}
      actions={<button type="button">Comprar</button>}
      loading
    >
      Estoque: 42 unidades
    </Card>
  ),
  extra: [
    () => (
      <Card layout="horizontal" variant="tonal" title="Entrega 118" headingLevel={3}>
        Sem carregamento
      </Card>
    ),
    () => <Card variant="plain">Só conteúdo</Card>,
    () => (
      <Card align="center" color="primary" variant="tonal" title="Pedido 1042" onClick={() => {}}>
        Botão do cartão
      </Card>
    ),
  ],
});
