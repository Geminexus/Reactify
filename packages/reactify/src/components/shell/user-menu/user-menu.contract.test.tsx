import type { RefObject } from "react";
import { UserIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import type { ActionConfig } from "../../actions/action-menu/action-config";
import { UserMenu, userMenuParts, userMenuStates } from "./user-menu";

const actions: ActionConfig[] = [
  { id: "profile", label: "Meu perfil", icon: <UserIcon />, href: "/perfil" },
  { id: "billing", label: "Assinatura", disabled: "Só o dono da conta", onSelect: () => {} },
  { id: "sign-out", label: "Sair", destructive: true, onSelect: () => {} },
];

describePieceContract({
  name: "UserMenu",
  slot: "user-menu",
  parts: userMenuParts,
  states: userMenuStates,
  // O avatar e a pessoa do cabeçalho são peças do kit, com a guarda delas.
  subpieceSlots: ["avatar", "person", "truncated-text"],
  // O grupo de uma seção: moldura do menu, sem classe própria.
  internalSlots: ["user-menu-section"],
  render: (probe) => (
    <UserMenu
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz é o botão do gatilho.
      ref={probe.ref as RefObject<HTMLButtonElement | null>}
      name="Renata Souza"
      email="renata@lojaaurora.com.br"
      sections={[
        {
          id: "orgs",
          label: "Organizações",
          actions: [{ id: "org-aurora", label: "Loja Aurora", onSelect: () => {} }],
        },
      ]}
      actions={actions}
      defaultOpen
    >
      Plano Profissional
    </UserMenu>
  ),
  extra: [
    () => (
      <UserMenu
        trigger="person"
        name="Diego Martins"
        email="diego@lojaaurora.com.br"
        actions={[]}
      />
    ),
  ],
});
