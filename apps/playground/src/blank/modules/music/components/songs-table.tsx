import { useMemo, type ReactElement, type ReactNode } from "react";

import {
  DataTable,
  TruncatedText,
  useFormat,
  type ColumnConfig,
  type DataTableProps,
} from "@geminexus/reactify";

import type { Song } from "../types";
import { SongCode } from "./song-code";
import { SongCover } from "./song-cover";

/** O estado da busca das músicas, como `List` e `DataTable` o recebem (o `useQuery` serve direto). */
export type SongsQuery = DataTableProps<Song>["query"];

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
  query,
  actions,
}: {
  label: string;
  songs: readonly Song[];
  /** O estado da busca (o resultado do `useQuery`): carregando, erro e "Tentar de novo". */
  query?: SongsQuery;
  /** Ação na ponta de cada linha (o favorito). */
  actions?: (song: Song) => ReactNode;
}): ReactElement {
  const { formatNumber } = useFormat();
  // A posição de cada música, por id: uma busca por linha, não uma varredura.
  const positions = useMemo(
    () => new Map(songs.map((song, index) => [song.id, index + 1])),
    [songs],
  );
  // As colunas só mudam com os dados de que dependem, não a cada render.
  const columns = useMemo(() => {
    const list: ColumnConfig<Song>[] = [
      {
        id: "position",
        header: "#",
        type: "custom",
        width: "3.5rem",
        cell: (song) => (
          <span className="font-display text-title text-muted-foreground tabular-nums">
            {positions.get(song.id)}
          </span>
        ),
      },
      {
        id: "title",
        header: "Título",
        type: "custom",
        width: "auto",
        cell: (song) => (
          <span className="flex min-w-0 items-center gap-3.5">
            <span className="size-12 shrink-0 overflow-hidden rounded-sm">
              <SongCover id={song.id} hue={song.hue} src={song.coverUrl} />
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
        width: "14rem",
        type: "custom",
        cell: (song) => <TruncatedText text={song.album} className="text-muted-foreground" />,
      },
      {
        id: "plays",
        header: "Cantadas",
        type: "custom",
        align: "end",
        width: "7rem",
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
        width: "5rem",
        cell: (song) => (
          <span className="text-muted-foreground tabular-nums">{durationText(song.duration)}</span>
        ),
      },
      {
        id: "code",
        header: "Código",
        type: "custom",
        align: "end",
        width: "7.5rem",
        cell: (song) => (
          <span className="flex flex-col items-end">
            <SongCode song={song} />
          </span>
        ),
      },
    ];
    if (actions) {
      list.push({ id: "actions", header: "", type: "custom", width: "3.25rem", cell: actions });
    }
    return list;
  }, [formatNumber, positions, actions]);
  // Sem os textos de cima e do rodapé: o título e o total ficam no cabeçalho
  // da lista (`SongList`).
  return (
    <DataTable
      aria-label={label}
      items={songs}
      columns={columns}
      divider="none"
      query={query}
      slots={{ summary: null, pageInfo: null }}
    />
  );
}
