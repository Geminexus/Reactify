import type { ReactNode } from "react";

import type { ErrorKind } from "../../../lib/error-detail";
import type { KitIcons } from "../../../lib/icons";
import type { KitMessages } from "../../../lib/messages/types";

// O padrão de cada tipo de falha, sem componente: o `QueryState` (o erro de
// uma área) e a `ErrorPage` (o erro da tela inteira) leem daqui, e a
// classificação fica num lugar só.

/** O padrão de um tipo de falha: título, dica, ícone e se tentar de novo ajuda. */
export interface KindView {
  title: ReactNode;
  hint?: ReactNode;
  icon: ReactNode;
  retry: boolean;
  /** O ícone de perigo, em cor destrutiva. */
  danger: boolean;
}

// Buscar de novo não muda a resposta de 401, 403 e 404: sem "Tentar de novo".
export function kindView(
  kind: ErrorKind,
  messages: KitMessages,
  icons: KitIcons,
  genericTitle: string,
): KindView {
  const failure = { title: genericTitle, icon: icons.danger, retry: true, danger: true };
  switch (kind) {
    case "offline":
      return {
        title: messages.offlineTitle,
        hint: messages.offlineHint,
        icon: icons.offline,
        retry: true,
        danger: false,
      };
    case "network":
      return { ...failure, hint: messages.networkErrorHint };
    case "server":
      return { ...failure, hint: messages.serverErrorHint };
    case "unauthorized":
      return {
        title: messages.sessionExpiredTitle,
        hint: messages.sessionExpiredHint,
        icon: icons.forbidden,
        retry: false,
        danger: false,
      };
    case "forbidden":
      return {
        title: messages.noAccessTitle,
        hint: messages.noAccessDescription,
        icon: icons.forbidden,
        retry: false,
        danger: false,
      };
    case "notFound":
      return {
        title: messages.notFoundTitle,
        hint: messages.notFoundHint,
        icon: icons.notFound,
        retry: false,
        danger: false,
      };
    case "unknown":
      return failure;
  }
}
