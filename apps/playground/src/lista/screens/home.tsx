import { useState, type ReactElement } from "react";

import {
  Avatar,
  Button,
  Card,
  Chip,
  DataTable,
  Dialog,
  Image,
  ListItem,
  Page,
  RadioField,
  ScrollRow,
  ScrollRowItem,
  Stack,
  TextField,
  toast,
  useDisplay,
  useFormat,
  type ColumnConfig,
} from "@geminexus/reactify";

import { useLista } from "../app-state";
import {
  albums,
  artists,
  codeSystems,
  genres,
  hueColor,
  songs,
  type CodeSystem,
  type Song,
} from "../data";
import { Icon } from "../icons";
import { ListaSearch } from "../lista-shell";
import { FavoriteButton, SongCode, SongCover, SongList } from "../song-parts";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

/** Escolha do sistema de código: diálogo (sheet no celular) com rádios. */
function SystemPicker({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { system, setSystem } = useLista();
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Sistema de código"
      description="A lista, o ranking e a busca passam a mostrar os códigos do sistema escolhido."
    >
      <RadioField
        label="Sistema de código"
        options={codeSystems.map((s) => ({ value: s.id, label: s.label, description: s.sub }))}
        value={system}
        onChange={(value) => {
          if (!value) return;
          setSystem(value as CodeSystem);
          onOpenChange(false);
        }}
      />
    </Dialog>
  );
}

/** O destaque "Nº 1 mais cantada": cartão com capa, código e ação. */
function HeroCard({ song }: { song: Song }): ReactElement {
  const { system, openSong } = useLista();
  const { formatNumber } = useFormat();
  const label = codeSystems.find((s) => s.id === system)?.label ?? "";
  return (
    <Card
      variant="flat"
      layout={{ base: "vertical", md: "horizontal" }}
      media={<Image alt="" aspect="video" />}
      title={song.title}
      subtitle={`${song.artist} · ${formatNumber("compact", song.plays)} cantadas`}
      headingLevel={2}
      actions={
        <Button variant="flat" color="primary" onClick={() => openSong(song.id)}>
          Ver código
        </Button>
      }
    >
      <span className="text-label">Nº 1 mais cantada</span>
      <Stack direction="horizontal" gap="sm" align="center">
        <Chip size="md" variant="tonal" color="primary">
          {label}
        </Chip>
        <span className="text-display">{song.codes[system]}</span>
      </Stack>
    </Card>
  );
}

const tableColumns: ColumnConfig<Song>[] = [
  {
    id: "title",
    header: "Título",
    accessor: (s) => s.title,
    cell: (s) => (
      <ListItem title={s.title} description={s.artist} cover={<SongCover />} density="compact" />
    ),
  },
  { id: "album", header: "Álbum", accessor: (s) => s.album, priority: 2 },
  { id: "plays", header: "Cantadas", type: "number", format: "compact", accessor: (s) => s.plays },
  {
    id: "time",
    header: "Tempo",
    type: "number",
    format: "duration",
    accessor: (s) => s.durationMs,
    priority: 3,
  },
  {
    id: "code",
    header: "Código",
    type: "custom",
    sortable: false,
    align: "end",
    cell: (s) => <SongCode song={s} />,
  },
  {
    id: "fav",
    header: "Favorito",
    type: "custom",
    sortable: false,
    cell: (s) => <FavoriteButton song={s} />,
  },
];

/** "Mais cantadas": linhas no celular, tabela no desktop (como no canvas). */
function Ranking({ items }: { items: ReadonlyArray<Song> }): ReactElement {
  const { mobile } = useDisplay();
  const { openSong, system } = useLista();
  const label = codeSystems.find((s) => s.id === system)?.label ?? "";
  return (
    <Stack gap="sm">
      <Stack direction="horizontal" justify="between" align="center">
        <h2>Mais cantadas</h2>
        <small>códigos {label}</small>
      </Stack>
      {mobile ? (
        <SongList label="Mais cantadas" items={items} ordered />
      ) : (
        <DataTable
          items={[...items]}
          columns={tableColumns}
          onItemClick={(s) => openSong(s.id)}
          aria-label="Mais cantadas"
        />
      )}
    </Stack>
  );
}

function TopArtists(): ReactElement {
  const { formatNumber } = useFormat();
  return (
    <Stack gap="sm">
      <h2>Artistas em alta</h2>
      <ScrollRow label="Artistas em alta">
        {artists.map((a) => (
          <ScrollRowItem key={a.id} value={a.id}>
            {/* Lacuna: o Card não centraliza (artista em coluna, centrado no canvas). */}
            <Card
              variant="plain"
              href={`/busca?q=${encodeURIComponent(a.name)}`}
              media={<Avatar name={a.name} color={hueColor(a.hue)} size="2xl" />}
              title={a.name}
              subtitle={`${formatNumber("compact", a.plays)} cantadas`}
            />
          </ScrollRowItem>
        ))}
      </ScrollRow>
    </Stack>
  );
}

function TopAlbums(): ReactElement {
  return (
    <Stack gap="sm">
      <h2>Álbuns mais cantados</h2>
      <ScrollRow label="Álbuns mais cantados">
        {albums.map((b) => (
          <ScrollRowItem key={b.id} value={b.id}>
            <Card
              variant="plain"
              href={`/busca?q=${encodeURIComponent(b.title)}`}
              media={<Image alt="" aspect="square" />}
              title={b.title}
              subtitle={`${b.artist} · ${b.year}`}
            />
          </ScrollRowItem>
        ))}
      </ScrollRow>
    </Stack>
  );
}

function SuggestCard(): ReactElement {
  return (
    <Card
      title="Faltou uma música?"
      subtitle="Sugira e a gente cadastra. Não precisa de conta."
      layout={{ base: "vertical", sm: "horizontal" }}
      actions={
        <Dialog
          trigger={
            <Button variant="flat" color="primary">
              Sugerir música
            </Button>
          }
          title="Sugerir música"
          description="A curadoria confere e cadastra em até dois dias."
          onSubmit={(_event, { close }) => {
            toast.success("Sugestão enviada");
            close();
          }}
          actions={({ close }) => (
            <>
              <Button variant="text" onClick={close}>
                Cancelar
              </Button>
              <Button type="submit" variant="flat" color="primary">
                Enviar sugestão
              </Button>
            </>
          )}
        >
          <TextField name="title" label="Música" required />
          <TextField name="artist" label="Artista" />
        </Dialog>
      }
    />
  );
}

export function HomeScreen(): ReactElement {
  const { system } = useLista();
  const [genre, setGenre] = useState("Todos");
  const [pickerOpen, setPickerOpen] = useState(false);
  const label = codeSystems.find((s) => s.id === system)?.label ?? "";
  const ranked = [...songs]
    .filter((s) => genre === "Todos" || s.genre === genre)
    .sort((a, b) => b.plays - a.plays);
  const [top, ...rest] = ranked;

  return (
    <Page
      title="Início"
      description={greeting()}
      actions={[
        { id: "system", label: `Sistema ${label}`, onSelect: () => setPickerOpen(true) },
        { id: "admin", label: "Administração", href: "/admin", icon: <Icon name="shield" /> },
      ]}
    >
      <Stack gap="lg">
        <ListaSearch hideAt="md" />
        <ScrollRow label="Filtrar o ranking por gênero" value={genre} onValueChange={setGenre}>
          {genres.map((g) => (
            <ScrollRowItem key={g} value={g}>
              {({ selected, select }) => (
                <Chip selected={selected} onClick={select}>
                  {g}
                </Chip>
              )}
            </ScrollRowItem>
          ))}
        </ScrollRow>
        {top ? <HeroCard song={top} /> : null}
        <Card
          href="/sala"
          prependIcon={<Icon name="party" />}
          title="Você está no Bar do Palco"
          subtitle="A sala de festa está aberta. Peça músicas pelo celular."
        />
        <Ranking items={rest} />
        <TopArtists />
        <TopAlbums />
        <SuggestCard />
      </Stack>
      <SystemPicker open={pickerOpen} onOpenChange={setPickerOpen} />
    </Page>
  );
}
