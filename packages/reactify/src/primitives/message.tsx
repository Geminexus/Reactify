// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/message.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { MessageGroup as ShadcnMessageGroup } from "../vendor/shadcn/message";

/**
 * Primitivo: mensagem de conversa por partes (`Message`, `MessageAvatar`,
 * `MessageHeader`, `MessageContent`, `MessageFooter`), em `MessageGroup`. O
 * kit não tem componente de chat: use o primitivo direto, com o `Bubble`.
 */
export const MessageGroup = ShadcnMessageGroup;

export {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "../vendor/shadcn/message";
