// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/card.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { Card as ShadcnCard } from "../vendor/shadcn/card";

/**
 * Primitivo: cartão por partes (`CardHeader`, `CardTitle`, `CardDescription`,
 * `CardAction`, `CardContent`, `CardFooter`). Prefira o `Card` de
 * `components/content/card` (`variant`, `density`, título e ações por prop,
 * `--surface`); use o primitivo para um cartão de estrutura própria.
 */
export const Card = ShadcnCard;

export {
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
} from "../vendor/shadcn/card";
