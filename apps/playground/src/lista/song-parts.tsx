import type { ReactElement } from "react";

import {
  Avatar,
  type AvatarSize,
  Button,
  Card,
  Chip,
  Dialog,
  Drawer,
  Image,
  List,
  ListItem,
  ListItemActions,
  ListItemCover,
  ListItemDescription,
  ListItemMeta,
  ListItemPosition,
  ListItemTitle,
  Stack,
  toast,
  useDisplay,
  useFormat,
} from "@geminexus/reactify";

import { useLista } from "./app-state";
import { codeSystems, hueColor, songById, type Song } from "./data";
import { Icon } from "./icons";

/**
 * A capa: sem foto no exemplo, a reserva do `Image` (slot `fallback`) é uma
 * placa no matiz do item, desenhada pelo `Avatar` com cor livre.
 */
export function SongCover({
  hue,
  size = "md",
  aspect = "square",
}: {
  hue: number;
  size?: AvatarSize;
  aspect?: "square" | "video";
}): ReactElement {
  return (
    <Image
      alt=""
      aspect={aspect}
      fallback={
        <Avatar alt="" color={hueColor(hue)} size={size} fallback={<Icon name="music" />} />
      }
    />
  );
}

/** O código no sistema escolhido (a ponta da linha). */
export function SongCode({ song }: { song: Song }): ReactElement {
  const { system } = useLista();
  // Lacuna: não há papel "número em cartaz" (fonte de display + tabular).
  // Lacuna: o `meta` do ListItem é de uma linha; o pacote desce para a descrição.
  return <span className="text-heading">{song.codes[system]}</span>;
}

export function FavoriteButton({ song }: { song: Song }): ReactElement {
  const { favorites, toggleFavorite } = useLista();
  const on = favorites.has(song.id);
  // Lacuna: o Button não tem estado de alternância (`pressed`); o app passa o
  // `aria-pressed` nativo e troca o ícone.
  return (
    <Button
      variant="text"
      color={on ? "primary" : "neutral"}
      size="icon"
      aria-label={`Favoritar ${song.title}`}
      aria-pressed={on}
      onClick={() => toggleFavorite(song.id)}
    >
      <Icon name="heart" filled={on} />
    </Button>
  );
}

function SongTitle({ song }: { song: Song }): ReactElement {
  if (!song.tag) return <>{song.title}</>;
  return (
    <>
      {song.title}{" "}
      <Chip size="md" variant="tonal">
        {song.tag}
      </Chip>
    </>
  );
}

/** A linha de música (o "SongRow" do canvas) por composição do `ListItem`. */
export function SongRow({ song }: { song: Song }): ReactElement {
  const { openSong } = useLista();
  const { formatNumber } = useFormat();
  return (
    // Por partes: o `ListItem` por props não desenha a posição da `List ordered`
    // (lacuna anotada); as partes a desenham.
    <ListItem textValue={song.title} onClick={() => openSong(song.id)}>
      <ListItemPosition />
      <ListItemCover>
        <SongCover hue={song.hue} />
      </ListItemCover>
      <ListItemTitle>
        <SongTitle song={song} />
      </ListItemTitle>
      <ListItemDescription>{`${song.artist} · ${formatNumber("compact", song.plays)} cantadas · pacote ${song.pack}`}</ListItemDescription>
      <ListItemMeta>
        <SongCode song={song} />
      </ListItemMeta>
      <ListItemActions>
        <FavoriteButton song={song} />
      </ListItemActions>
    </ListItem>
  );
}

/** Lista de músicas: numerada no ranking (`ordered`). */
export function SongList({
  label,
  items,
  ordered,
}: {
  label: string;
  items: ReadonlyArray<Song>;
  ordered?: boolean;
}): ReactElement {
  return (
    <List
      label={label}
      items={items}
      ordered={ordered}
      getItemId={(song) => song.id}
      renderItem={(song) => <SongRow song={song} />}
      empty={{ title: "Nenhuma música aqui", description: "Tente outro gênero ou a busca." }}
    />
  );
}

function SongDetail({ song }: { song: Song }): ReactElement {
  const { system, setSystem } = useLista();
  const { formatNumber } = useFormat();
  const current = codeSystems.find((s) => s.id === system) ?? codeSystems[0]!;
  const others = codeSystems.filter((s) => s.id !== system);
  return (
    <Stack gap="lg">
      <ListItem
        title={song.title}
        description={`${song.artist} · ${song.album}`}
        details={`${formatNumber("compact", song.plays)} cantadas · ${formatNumber("duration", song.durationMs)}`}
        cover={<SongCover hue={song.hue} />}
      />
      <Card
        title={`Código · ${current.label}`}
        subtitle={`Pacote ${song.pack}`}
        headerActions={
          <Button
            variant="flat"
            color="primary"
            prependIcon={<Icon name="copy" />}
            onClick={() => toast.success(`Código ${song.codes[system]} copiado`)}
          >
            Copiar
          </Button>
        }
      >
        <span className="text-display">{song.codes[system]}</span>
      </Card>
      <List
        label="Outros códigos"
        items={others}
        divider="line"
        render={(other) => ({
          id: other.id,
          title: other.label,
          description: "Tocar copia o código e passa a usar este sistema no app.",
          details: song.codes[other.id],
          onClick: () => {
            setSystem(other.id);
            toast(`Agora o app mostra os códigos ${other.label}`);
          },
        })}
      />
      <Stack direction="horizontal" gap="sm" align="center">
        <Button
          variant="outlined"
          href="https://player.example.com"
          target="_blank"
          prependIcon={<Icon name="play" />}
        >
          Abrir no player
        </Button>
        <FavoriteButton song={song} />
      </Stack>
      <Stack direction="horizontal" gap="sm" wrap>
        <Chip variant="outlined">{song.genre}</Chip>
        <Chip variant="outlined">{song.album}</Chip>
        <Chip variant="outlined">{formatNumber("duration", song.durationMs)}</Chip>
      </Stack>
      <Button
        variant="text"
        onClick={() => toast.info("Obrigado! A correção vai para a curadoria.")}
      >
        Corrigir esta música
      </Button>
    </Stack>
  );
}

/**
 * O detalhe da música: painel `end` no desktop (drawer do `AppShell`) e
 * sheet no celular (o `Dialog` vira sheet sozinho).
 */
export function SongPanel(): ReactElement | null {
  const { openSongId, openSong } = useLista();
  const { mobile } = useDisplay();
  if (!openSongId) return null;
  const song = songById(openSongId);
  if (mobile) {
    return (
      <Dialog
        open
        onOpenChange={(open) => !open && openSong(null)}
        title="Detalhes da música"
        mobile="sheet"
      >
        <SongDetail song={song} />
      </Dialog>
    );
  }
  return null;
}

/** A drawer `end` do desktop com o detalhe; no celular quem mostra é o `SongPanel`. */
export function SongDrawer(): ReactElement | null {
  const { openSongId, openSong } = useLista();
  const { mobile } = useDisplay();
  if (!openSongId || mobile) return null;
  const song = songById(openSongId);
  return (
    <Drawer
      location="end"
      mode="permanent"
      label="Detalhes da música"
      header={
        <Stack direction="horizontal" justify="between" align="center">
          <span className="text-label">Detalhes da música</span>
          <Button
            variant="text"
            size="icon"
            aria-label="Fechar detalhes"
            onClick={() => openSong(null)}
          >
            <Icon name="close" />
          </Button>
        </Stack>
      }
    >
      <SongDetail song={song} />
    </Drawer>
  );
}
