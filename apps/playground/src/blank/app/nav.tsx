import { useMemo } from "react";

import type { NavSection } from "@geminexus/reactify";

import { resolveNav, type ConditionalNavSection } from "../core/navigation/conditional-nav";
import { useSession, type Session } from "../core/session/use-session";
import { Icon } from "../core/ui/icon";
import { route } from "./navigation";

// O menu do app: a Drawer (desktop) e a BottomNav (celular) leem esta config.
// `mobile: true` põe o item na barra do celular, com o `shortLabel` quando o
// texto lá é outro; o resto fica no "Mais". `when` mostra o item só quando a
// condição vale. `count` é o total ao lado do item (por enquanto fixo; depois
// vem do backend).
const sections: ReadonlyArray<ConditionalNavSection<Session>> = [
  {
    id: "discover",
    label: "Descobrir",
    items: [
      {
        id: "home",
        label: "Início",
        href: route("music.home"),
        exact: true,
        icon: <Icon name="home" />,
        activeIcon: <Icon name="home" filled />,
        mobile: true,
      },
      {
        id: "artists",
        label: "Artistas",
        shortLabel: "Explorar",
        href: route("artist.list"),
        count: 12,
        icon: <Icon name="artists" />,
        activeIcon: <Icon name="artists" filled />,
        mobileIcon: <Icon name="explore" />,
        mobileActiveIcon: <Icon name="explore" filled />,
        mobile: true,
      },
      {
        id: "genres",
        label: "Gêneros",
        href: route("genre.list"),
        icon: <Icon name="genres" />,
        activeIcon: <Icon name="genres" filled />,
        count: 5,
      },
      {
        id: "venues",
        label: "Onde cantar",
        shortLabel: "Onde",
        href: route("music.venues"),
        count: 6,
        icon: <Icon name="venues" />,
        activeIcon: <Icon name="venues" filled />,
        mobile: true,
      },
      {
        id: "partyRoom",
        label: "Sala de festa",
        href: route("music.partyRoom"),
        icon: <Icon name="partyRoom" />,
        activeIcon: <Icon name="partyRoom" filled />,
      },
    ],
  },
  {
    id: "mine",
    label: "Minha área",
    items: [
      {
        id: "favorites",
        label: "Favoritos",
        href: route("user.favorites"),
        count: 3,
        icon: <Icon name="favorites" />,
        activeIcon: <Icon name="favorites" filled />,
        mobile: true,
      },
      {
        id: "profile",
        label: "Perfil",
        href: route("user.profile"),
        icon: <Icon name="profile" />,
        activeIcon: <Icon name="profile" filled />,
        mobile: true,
        when: (session) => session.authenticated,
      },
    ],
  },
];

/** O menu com só os itens que valem para a sessão atual. */
export function useAppNav(): NavSection[] {
  const { authenticated } = useSession();
  return useMemo(() => resolveNav(sections, { authenticated }), [authenticated]);
}
