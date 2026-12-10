import type { RefObject } from "react";
import { DownloadIcon, PlusIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Button, buttonParts, buttonStates } from "./button";

describePieceContract({
  name: "Button",
  slot: "button",
  parts: buttonParts,
  states: buttonStates,
  render: (probe) => (
    <Button
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do botão é um `button`.
      ref={probe.ref as RefObject<HTMLButtonElement | null>}
      variant="flat"
      color="primary"
      prependIcon={<PlusIcon />}
      appendIcon={<DownloadIcon />}
      loading
      success={false}
    >
      Salvar pedido
    </Button>
  ),
  extra: [
    () => <Button success>Salvar</Button>,
    () => <Button disabled="Sem estoque">Vender</Button>,
    () => <Button href="/pedidos">Pedidos</Button>,
    () => <Button defaultPressed>Seguir pedido</Button>,
    () => (
      <Button loading loadingVariant="border" rounded="full">
        Enviar
      </Button>
    ),
  ],
});
