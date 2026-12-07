"use client";

// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/separator.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { Separator as ShadcnSeparator } from "../vendor/shadcn/separator";

/**
 * Primitivo: fio de 1px horizontal ou vertical do Base UI. O kit não tem
 * componente equivalente: use o primitivo direto.
 */
export const Separator = ShadcnSeparator;
