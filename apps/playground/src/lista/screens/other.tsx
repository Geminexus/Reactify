import type { ReactElement } from "react";

import {
  Alert,
  Avatar,
  Button,
  Card,
  Highlight,
  List,
  Page,
  Stack,
  SwitchField,
  Tabs,
  useFormat,
} from "@geminexus/reactify";

import { useLista } from "../app-state";
import { artists, genres, hueColor, songs } from "../data";
import { SongList } from "../song-parts";
import { AppOnly } from "../app-only";

export function ExploreScreen(): ReactElement {
  const { formatPlural, formatNumber } = useFormat();
  return (
    <Page
      title="Explorar"
      description={formatPlural(artists.length, { one: "# artista", other: "# artistas" })}
    >
      <Tabs
        label="Explorar por"
        tabs={[
          {
            value: "artistas",
            label: "Artistas",
            content: (
              <List
                label="Artistas"
                items={artists}
                layout="media"
                render={(a) => ({
                  id: a.id,
                  title: a.name,
                  description: `${formatPlural(a.songs, { one: "# música", other: "# músicas" })} · ${formatNumber("compact", a.plays)} cantadas`,
                  media: <Avatar name={a.name} color={hueColor(a.hue)} />,
                  href: `/busca?q=${encodeURIComponent(a.name)}`,
                })}
              />
            ),
          },
          {
            value: "generos",
            label: "Gêneros",
            content: (
              <List
                label="Gêneros"
                items={genres.slice(1)}
                layout="grid"
                columns={{ base: 2, md: 3 }}
                render={(g) => ({
                  id: g,
                  title: g,
                  description: formatPlural(songs.filter((s) => s.genre === g).length, {
                    0: "nenhuma música",
                    one: "# música",
                    other: "# músicas",
                  }),
                  href: `/busca?q=${encodeURIComponent(g)}`,
                })}
              />
            ),
          },
        ]}
      />
    </Page>
  );
}

export function FavoritesScreen(): ReactElement {
  const { favorites } = useLista();
  const items = songs.filter((s) => favorites.has(s.id));
  return (
    <Page title="Favoritos">
      <Stack gap="lg">
        <Alert
          tone="info"
          title="Seus favoritos estão salvos só neste aparelho."
          actions={
            <Button variant="flat" color="primary">
              Criar conta
            </Button>
          }
        >
          Crie uma conta para não perder.
        </Alert>
        <SongList label="Músicas favoritas" items={items} />
      </Stack>
    </Page>
  );
}

export function WhereScreen(): ReactElement {
  return (
    <Page title="Onde cantar" description="Bares com máquina perto de você">
      <Stack gap="lg">
        <AppOnly icon="map" name="mapa">
          O mapa dos bares fica no app (o kit não desenha mapa).
        </AppOnly>
        <List
          label="Bares"
          items={[
            { id: "b1", name: "Bar do Palco", where: "Rua das Flores, 120 · 400 m", open: true },
            { id: "b2", name: "Karaokê da Praça", where: "Praça Central, 8 · 1,2 km", open: false },
          ]}
          layout="media"
          render={(b) => ({
            id: b.id,
            title: b.name,
            description: b.where,
            details: b.open ? "Sala de festa aberta" : "Sem festa agora",
            href: "/sala",
          })}
        />
      </Stack>
    </Page>
  );
}

export function ProfileScreen(): ReactElement {
  const { simulateOffline, setSimulateOffline } = useLista();
  return (
    <Page title="Perfil">
      <Stack gap="lg">
        <Card
          // A placa do `prependIcon` tem 40 px: o avatar segue o tamanho dela.
          prependIcon={<Avatar name="Marina Souza" size="md" color="primary" />}
          title="Marina Souza"
          subtitle="marina@exemplo.com"
        />
        <SwitchField
          label="Simular sem conexão"
          hint="Mostra o aviso global do AppShell (banner) sem desligar a rede."
          value={simulateOffline}
          onChange={(on) => setSimulateOffline(!!on)}
        />
      </Stack>
    </Page>
  );
}

export function SearchScreen({ query }: { query: string }): ReactElement {
  const { formatPlural } = useFormat();
  const text = query.toLowerCase();
  const found = songs.filter((s) =>
    `${s.title} ${s.artist} ${s.genre} ${s.album}`.toLowerCase().includes(text),
  );
  const foundArtists = artists.filter((a) => a.name.toLowerCase().includes(text));
  return (
    <Page
      title={`Busca: ${query}`}
      description={formatPlural(found.length + foundArtists.length, {
        0: "nada encontrado",
        one: "# resultado",
        other: "# resultados",
      })}
    >
      <Stack gap="lg">
        {foundArtists.length ? (
          <List
            label="Artistas"
            items={foundArtists}
            layout="media"
            render={(a) => ({
              id: a.id,
              title: <Highlight text={a.name} query={query} />,
              textValue: a.name,
              media: <Avatar name={a.name} color={hueColor(a.hue)} />,
            })}
          />
        ) : null}
        <SongList label="Músicas" items={found} />
      </Stack>
    </Page>
  );
}
