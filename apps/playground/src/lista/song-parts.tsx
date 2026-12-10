import type { ReactElement } from "react";

import {
  Avatar,
  type AvatarSize,
  Button,
  Card,
  Chip,
  Dialog,
  Drawer,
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
 * O raio da capa por tamanho, perto do canvas (14 a 16 px em 54 px): o fator de
 * raio do tema (1,5) deixaria a capa pequena redonda com um raio só.
 */
function coverRounded(size: AvatarSize | undefined): "xs" | "sm" | "lg" {
  if (size === "xs" || size === "sm" || size === "md") return "xs";
  if (size === "xl" || size === "2xl") return "lg";
  return "sm";
}

/**
 * A capa: sem foto no exemplo, uma placa quadrada arredondada no matiz do
 * item, desenhada pelo `Avatar` com cor livre. Com foto, o mesmo `Avatar`
 * recebe o `src`.
 */
export function SongCover({ hue, size }: { hue: number; size?: AvatarSize }): ReactElement {
  return (
    <Avatar
      alt=""
      color={hueColor(hue)}
      size={size}
      rounded={coverRounded(size)}
      fallback={<Icon name="music" />}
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
export function SongRow({ song, position }: { song: Song; position?: number }): ReactElement {
  const { openSong } = useLista();
  const { formatNumber } = useFormat();
  return (
    // Por partes: o `ListItem` por props não desenha a posição da `List ordered`
    // (lacuna anotada); as partes a desenham.
    <ListItem textValue={song.title} onClick={() => openSong(song.id)}>
      {/* A posição em cartaz: o filho troca o número do contexto. */}
      <ListItemPosition>
        {position === undefined ? null : (
          <span className="text-heading">{formatNumber("integer", position)}</span>
        )}
      </ListItemPosition>
      <ListItemCover>
        <SongCover hue={song.hue} />
      </ListItemCover>
      <ListItemTitle>
        <SongTitle song={song} />
      </ListItemTitle>
      <ListItemDescription>{`${song.artist} · ${formatNumber("compact", song.plays)} cantadas`}</ListItemDescription>
      <ListItemMeta>
        <SongCode song={song} />
      </ListItemMeta>
      <ListItemActions>
        <FavoriteButton song={song} />
      </ListItemActions>
    </ListItem>
  );
}

/** Lista de músicas: numerada no ranking (`ordered`, a partir de `start`). */
export function SongList({
  label,
  items,
  ordered,
  start,
}: {
  label: string;
  items: ReadonlyArray<Song>;
  ordered?: boolean;
  start?: number;
}): ReactElement {
  return (
    <List
      label={label}
      items={items}
      ordered={ordered}
      start={start}
      getItemId={(song) => song.id}
      renderItem={(song, { position }) => (
        <SongRow song={song} position={ordered ? position : undefined} />
      )}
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
          variant="tonal"
          href="https://player.example.com"
          target="_blank"
          prependIcon={<Icon name="play" />}
        >
          Abrir no player
        </Button>
        <FavoriteButton song={song} />
      </Stack>
      <Stack direction="horizontal" gap="sm" wrap>
        <Chip variant="tonal">{song.genre}</Chip>
        <Chip variant="tonal">{song.album}</Chip>
        <Chip variant="tonal">{formatNumber("duration", song.durationMs)}</Chip>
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
