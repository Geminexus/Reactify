// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/avatar.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { Avatar as ShadcnAvatar } from "../vendor/shadcn/avatar";

/**
 * Primitivo: foto redonda de pessoa ou marca, com `AvatarImage` e o
 * `AvatarFallback` (iniciais) enquanto a imagem não carrega, mais
 * `AvatarBadge` e `AvatarGroup`. Para o app, use o componente `Avatar` (e o
 * `AvatarGroup`) de `components/content/avatar`, com iniciais, anel, tamanhos
 * e o nome acessível; o primitivo fica para montar uma peça nova.
 */
export const Avatar = ShadcnAvatar;

export {
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
} from "../vendor/shadcn/avatar";
