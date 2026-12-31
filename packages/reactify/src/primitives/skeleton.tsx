// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/skeleton.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Ajuste por classe: o tom
// próprio do esqueleto, visível sobre `muted` e sobre o cartão, e o pulso no
// ciclo contínuo do kit (`motion-skeleton`), no lugar do `animate-pulse`.
import { withClasses } from "../lib/with-classes";
import { Skeleton as ShadcnSkeleton } from "../vendor/shadcn/skeleton";

/**
 * Primitivo: um bloco que pulsa no lugar do conteúdo. Prefira o `Skeleton` de
 * `components/feedback/skeleton`, com presets (`text`, `list`, `card`,
 * `table`) e o anúncio "Carregando"; use o primitivo para a forma exata de
 * uma peça própria.
 */
export const Skeleton = withClasses(ShadcnSkeleton, "bg-skeleton motion-skeleton");
