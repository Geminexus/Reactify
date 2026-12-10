import type { ReactElement } from "react";

import {
  Alert,
  AppBar,
  AppShell,
  Avatar,
  BottomNav,
  Button,
  ChipGroup,
  Drawer,
  List,
  SearchField,
  Stack,
  TruncatedText,
  useOnline,
  type NavConfig,
  type SearchItem,
} from "@geminexus/reactify";

import { useLista } from "./app-state";
import { artists, codeSystems, genres, songs, type CodeSystem } from "./data";
import { Icon } from "./icons";
import { navigate } from "./router";
import { SongCover, SongDrawer, SongPanel } from "./song-parts";

// A config da Drawer (desktop). A BottomNav do celular tem a sua (abaixo).
const nav: NavConfig = [
  {
    id: "descobrir",
    label: "Descobrir",
    items: [
      {
        id: "inicio",
        label: "Início",
        href: "/",
        exact: true,
        icon: <Icon name="home" />,
      },
      {
        id: "explorar",
        label: "Explorar",
        href: "/explorar",
        icon: <Icon name="compass" />,
      },
      { id: "onde", label: "Onde cantar", href: "/onde", icon: <Icon name="pin" /> },
    ],
  },
  {
    id: "minha",
    label: "Minha área",
    items: [
      {
        id: "favoritos",
        label: "Favoritos",
        href: "/favoritos",
        icon: <Icon name="heart" />,
        badge: 2,
      },
      { id: "sala", label: "Sala de festa", href: "/sala", icon: <Icon name="party" /> },
      { id: "perfil", label: "Perfil", href: "/perfil", icon: <Icon name="user" /> },
    ],
  },
];

// A barra do celular: cinco abas de rótulo curto, como no canvas. A sala abre
// pelo cartão do Início (no canvas, pelo botão flutuante). Com uma config só
// dela, todos os itens cabem na barra e o "Mais" não aparece.
const mobileNav: NavConfig = [
  {
    id: "celular",
    label: "Navegação",
    items: [
      {
        id: "inicio",
        label: "Início",
        href: "/",
        exact: true,
        icon: <Icon name="home" />,
        mobile: true,
      },
      {
        id: "explorar",
        label: "Explorar",
        href: "/explorar",
        icon: <Icon name="compass" />,
        mobile: true,
      },
      { id: "onde", label: "Onde", href: "/onde", icon: <Icon name="pin" />, mobile: true },
      {
        id: "favoritos",
        label: "Favoritos",
        href: "/favoritos",
        icon: <Icon name="heart" />,
        badge: 2,
        mobile: true,
      },
      { id: "perfil", label: "Perfil", href: "/perfil", icon: <Icon name="user" />, mobile: true },
    ],
  },
];

/** Sugestões da busca: artistas, músicas e gêneros, agrupados. */
export const searchItems: ReadonlyArray<SearchItem> = [
  ...artists.map((a) => ({
    id: `artist-${a.id}`,
    label: a.name,
    description: `${a.songs} músicas`,
    media: <Avatar name={a.name} size="sm" />,
    group: "Artistas",
    href: `/busca?q=${encodeURIComponent(a.name)}`,
  })),
  ...songs.map((s) => ({
    id: `song-${s.id}`,
    label: s.title,
    description: `${s.artist} · código ${s.codes.raf}`,
    group: "Músicas",
  })),
  ...genres.slice(1).map((g) => ({
    id: `genre-${g}`,
    label: g,
    description: "Gênero",
    group: "Gêneros",
    href: `/busca?q=${encodeURIComponent(g)}`,
  })),
];

export function ListaSearch({ hideAt }: { hideAt?: "md" | "mobile" }): ReactElement {
  const { openSong } = useLista();
  return (
    <SearchField
      label="Buscar músicas, artistas e gêneros"
      placeholder="O que vamos cantar?"
      items={searchItems}
      filter
      hide={hideAt}
      onSelect={(item) => {
        if (typeof item !== "string" && item.id.startsWith("song-")) openSong(item.id.slice(5));
      }}
      onSubmit={(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)}
    />
  );
}

// Grupo de chips de escolha única: quebra linha na largura da barra lateral
// (o `ButtonToggle` não quebra e cortava o "Sustenido" em 256 px).
function SystemToggle(): ReactElement {
  const { system, setSystem } = useLista();
  return (
    <ChipGroup
      label="Sistema de código padrão"
      items={codeSystems.map((s) => ({ value: s.id, label: s.label }))}
      value={[system]}
      onValueChange={(value) => value[0] && setSystem(value[0] as CodeSystem)}
      mandatory
    />
  );
}

function SideRecents(): ReactElement {
  const { openSong } = useLista();
  return (
    <List
      label="Recentes"
      items={songs.slice(0, 3)}
      density="compact"
      mediaSize="md"
      render={(s) => ({
        id: s.id,
        title: s.title,
        // Uma linha só: o nome longo corta com reticências e abre inteiro na dica.
        description: <TruncatedText text={s.artist} />,
        cover: <SongCover hue={s.hue} size="md" />,
        onClick: () => openSong(s.id),
      })}
    />
  );
}

function Brand(): ReactElement {
  return (
    <Stack direction="horizontal" gap="sm" align="center">
      <Avatar name="Lista de músicas" fallback={<Icon name="mic" />} color="primary" size="md" />
      <span className="text-heading">Lista de músicas</span>
    </Stack>
  );
}

/** Aviso global de conexão, na faixa do `banner` do `AppShell`. */
function OfflineBanner(): ReactElement | null {
  const online = useOnline();
  const { simulateOffline, setSimulateOffline } = useLista();
  if (online && !simulateOffline) return null;
  return (
    <Alert
      tone="warning"
      density="compact"
      rounded="none"
      title="Sem conexão · mostrando dados salvos"
      actions={
        <Button variant="text" size="sm" onClick={() => setSimulateOffline(false)}>
          Tentar
        </Button>
      }
    />
  );
}

export function ListaShell({ children }: { children: ReactElement }): ReactElement {
  return (
    <AppShell
      nav={nav}
      layout="drawerFirst"
      banner={<OfflineBanner />}
      appBar={
        <AppBar
          hide="mobile"
          actions={
            <Stack direction="horizontal" gap="sm" align="center">
              {/* Tonal da marca: o tonal neutro tem o tom da própria barra (lacuna 9). */}
              <Button
                variant="tonal"
                color="primary"
                prependIcon={<Icon name="plus" />}
                href="/sugerir"
              >
                Sugerir
              </Button>
              <Avatar name="Marina Souza" size="md" />
            </Stack>
          }
        >
          <ListaSearch />
        </AppBar>
      }
      start={
        <Drawer
          header={<Brand />}
          footer={
            <Stack gap="md">
              <span className="text-label">Recentes</span>
              <SideRecents />
              <span className="text-label">Sistema padrão</span>
              <SystemToggle />
            </Stack>
          }
        />
      }
      end={<SongDrawer />}
      mobileNav={<BottomNav nav={mobileNav} label="Navegação principal" />}
    >
      <>
        {children}
        <SongPanel />
      </>
    </AppShell>
  );
}
