import type { ReactElement } from "react";

import { List, useFormat, useResponsiveValue } from "@geminexus/reactify";

import type { Song } from "../types";
import { FavoriteButton } from "./favorite-button";
import { SongRow } from "./song-row";
import { SongsTable, type SongsQuery } from "./songs-table";

// O favorito de cada linha: lê o próprio estado (store por id), então tocar
// não renderiza a lista. Fora do componente, a função é estável.
const favorite = (song: Song) => <FavoriteButton songId={song.id} title={song.title} />;

/**
 * Uma lista de músicas numerada, com o favorito: em linhas no celular e em
 * tabela no desktop (pelo breakpoint do kit). Com `query`, o bloco tem o
 * próprio carregando (esqueleto no formato da lista ou da tabela), erro com
 * "Tentar de novo" e vazio; o título aparece na hora e o total, com os dados.
 */
export function SongList({
  label,
  songs = [],
  query,
}: {
  label: string;
  songs?: readonly Song[];
  /** O estado da busca (o resultado do `useQuery`). */
  query?: SongsQuery;
}): ReactElement {
  const mobile = useResponsiveValue({ mobile: true }, { fallback: false });
  const { formatPlural } = useFormat();
  const loaded = query === undefined || query.status === "success";
  return (
    <section className="flex flex-col gap-3">
      {/* O título à esquerda e o total à direita, nos dois tamanhos de tela. */}
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="text-heading">{label}</h2>
        {loaded && (
          <span className="text-meta text-muted-foreground tabular-nums">
            {formatPlural(songs.length, { one: "# música", other: "# músicas" })}
          </span>
        )}
      </header>
      {mobile ? (
        <List
          label={label}
          items={songs}
          query={query}
          getItemId={(song) => song.id}
          ordered
          renderItem={(song) => <SongRow song={song} actions={favorite(song)} />}
        />
      ) : (
        <SongsTable label={label} songs={songs} query={query} actions={favorite} />
      )}
    </section>
  );
}
