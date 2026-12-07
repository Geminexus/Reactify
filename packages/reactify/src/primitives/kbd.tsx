// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/kbd.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Ajuste por classe: o raio menor
// da tecla.
import { withClasses } from "../lib/with-classes";
import { Kbd as ShadcnKbd } from "../vendor/shadcn/kbd";

/**
 * Primitivo: tecla de atalho (`<kbd>`), e `KbdGroup` para combinações. O kit
 * não tem componente equivalente: use o primitivo direto.
 */
export const Kbd = withClasses(ShadcnKbd, "rounded-xs");

export { KbdGroup } from "../vendor/shadcn/kbd";
