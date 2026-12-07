// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/avatar.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { Avatar as ShadcnAvatar } from "../vendor/shadcn/avatar";

/**
 * Primitivo: foto redonda de pessoa ou marca, com `AvatarImage` e o
 * `AvatarFallback` (iniciais) enquanto a imagem não carrega, mais
 * `AvatarBadge` e `AvatarGroup`. O kit não tem componente de avatar: use o
 * primitivo direto, ou passe-o como `icon` de um `ListItem`.
 */
export const Avatar = ShadcnAvatar;

export {
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
} from "../vendor/shadcn/avatar";
