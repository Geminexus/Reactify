import { beforeAll } from "vitest";
import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Lightbox, lightboxParts, lightboxStates, preloadLightbox } from "./lightbox";

const photos = [
  { src: "/fotos/mochila-frente.jpg", alt: "Mochila de lona, de frente", caption: "Frente" },
  { src: "/fotos/mochila-costas.jpg", alt: "Mochila de lona, de costas", caption: "Costas" },
];

// A galeria é baixada na primeira abertura; pré-carregada, monta sem suspender.
beforeAll(async () => {
  await preloadLightbox();
});

describePieceContract({
  name: "Lightbox",
  slot: "lightbox",
  parts: lightboxParts,
  states: lightboxStates,
  // O carrossel de dentro, a fileira das miniaturas e os botões são peças do
  // kit (a guarda delas os cobre).
  subpieceSlots: ["carousel", "scroll-row", "button"],
  root: () => document.querySelector<HTMLElement>("[data-slot=lightbox]")!,
  render: (probe) => (
    <Lightbox
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      items={photos}
      defaultOpen
      defaultIndex={1}
      label="Fotos da mochila"
      thumbnails
    />
  ),
  extra: [() => <Lightbox items={photos.slice(0, 1)} defaultOpen />],
});
