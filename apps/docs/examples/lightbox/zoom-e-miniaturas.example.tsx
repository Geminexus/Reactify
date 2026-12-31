import { Button, Lightbox } from "@geminexus/reactify";
import { ZoomInIcon } from "lucide-react";

import { backpackPhotos } from "./fotos";

export default function ZoomAndThumbnails() {
  return (
    <Lightbox
      label="Fotos da mochila de lona"
      // Cada foto traz a miniatura (`thumb`) e a versão em alta (`src`).
      items={backpackPhotos}
      // A faixa de miniaturas sob a legenda: a da foto à vista fica marcada.
      thumbnails
      // O zoom já vem ligado; aqui ele vai até 6×, para ver a trama da lona.
      maxZoom={6}
      trigger={
        <Button variant="outlined" prependIcon={<ZoomInIcon aria-hidden />}>
          Ver os detalhes
        </Button>
      }
    />
  );
}
