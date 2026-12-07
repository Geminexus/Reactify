// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/bubble.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Ajuste por classe no
// `BubbleContent`: o contorno de foco rente do botão ou link de dentro.
import { withClasses } from "../lib/with-classes";
import {
  BubbleContent as ShadcnBubbleContent,
  BubbleGroup as ShadcnBubbleGroup,
} from "../vendor/shadcn/bubble";

/**
 * Primitivo: grupo de balões de conversa (`Bubble`, `BubbleContent`,
 * `BubbleReactions`), alinhados ao início ou ao fim. O kit não tem
 * componente de chat: use o primitivo direto, junto do `Message`.
 */
export const BubbleGroup = ShadcnBubbleGroup;

export const BubbleContent = withClasses(
  ShadcnBubbleContent,
  "[button,a]:focus-visible:focus-outline-flush",
);

export { Bubble, BubbleReactions } from "../vendor/shadcn/bubble";
