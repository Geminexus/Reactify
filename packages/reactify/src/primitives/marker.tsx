// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/marker.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { Marker as ShadcnMarker } from "../vendor/shadcn/marker";

/**
 * Primitivo: marca de texto apagado numa linha (`MarkerIcon`,
 * `MarkerContent`), solta, entre fios (`separator`) ou com fio embaixo
 * (`border`): "Hoje", "Novas mensagens". O kit não tem componente
 * equivalente: use o primitivo direto.
 */
export const Marker = ShadcnMarker;

export { MarkerIcon, MarkerContent, markerVariants } from "../vendor/shadcn/marker";
