import { createContext } from "react";

import type { Responsive } from "../../../lib/breakpoints";
import type { AvatarSize } from "./avatar.styles";

/**
 * O tamanho do `AvatarGroup` em volta, que vale quando o avatar não diz o
 * seu. Interno: o grupo o escreve e o `Avatar` o lê.
 */
export const AvatarGroupSizeContext = createContext<Responsive<AvatarSize> | undefined>(undefined);
