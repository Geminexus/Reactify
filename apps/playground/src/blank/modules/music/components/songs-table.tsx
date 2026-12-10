import type { ReactElement, ReactNode } from "react";

import { DataTable, TruncatedText, useFormat, type ColumnConfig } from "@geminexus/reactify";

import type { Song } from "../types";
import { SongCode } from "./song-code";
import { SongCover } from "./song-cover";

// "3:36": minutos e segundos.
function durationText(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * As músicas em tabela (desktop): posição, título com capa e artista, álbum,
 * vezes cantada, tempo e o código no sistema escolhido. Sem fio entre as
 * linhas; só o do cabeçalho.
 */
export function SongsTable({
  label,
  songs,
  actions,
}: {
  label: string;
  songs: readonly Song[];
  /** Ação na ponta de cada linha (o favorito). */
  actions?: (song: Song) => ReactNode;
}): ReactElement {
  const { formatNumber } = useFormat();
  const columns: ColumnConfig<Song>[] = [
    {
      id: "position",
      header: "#",
      type: "custom",
      width: "3rem",
      cell: (song) => (
        <span className="font-display text-title text-muted-foreground tabular-nums">
          {songs.indexOf(song) + 1}
        </span>
      ),
    },
    {
      id: "title",
      header: "Título",
      type: "custom",
      cell: (song) => (
        <span className="flex min-w-0 items-center gap-3.5">
          <span className="size-12 shrink-0 overflow-hidden rounded-sm">
            <SongCover hue={song.hue} src={song.coverUrl} />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <TruncatedText text={song.title} className="font-semibold" />
            <TruncatedText text={song.artist} className="text-meta text-muted-foreground" />
          </span>
        </span>
      ),
    },
    {
      id: "album",
      header: "Álbum",
      width: "12.5rem",
      type: "custom",
      cell: (song) => <TruncatedText text={song.album} className="text-muted-foreground" />,
    },
    {
      id: "plays",
      header: "Cantadas",
      type: "custom",
      align: "end",
      width: "7.5rem",
      cell: (song) => (
        <span className="text-muted-foreground tabular-nums">
          {formatNumber("compact", song.plays)}
        </span>
      ),
    },
    {
      id: "duration",
      header: "Tempo",
      type: "custom",
      align: "end",
      width: "4rem",
      cell: (song) => (
        <span className="text-muted-foreground tabular-nums">{durationText(song.duration)}</span>
      ),
    },
    {
      id: "code",
      header: "Código",
      type: "custom",
      align: "end",
      width: "7.75rem",
      cell: (song) => (
        <span className="flex flex-col items-end">
          <SongCode song={song} />
        </span>
      ),
    },
  ];
  if (actions) {
    columns.push({ id: "actions", header: "", type: "custom", width: "3.25rem", cell: actions });
  }
  return <DataTable label={label} items={songs} columns={columns} divider="none" />;
}
