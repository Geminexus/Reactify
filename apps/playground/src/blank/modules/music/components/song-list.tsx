import { useState, type ReactElement } from "react";

import { List, useFormat, useResponsiveValue } from "@geminexus/reactify";

import type { Song } from "../types";
import { FavoriteButton } from "./favorite-button";
import { SongRow } from "./song-row";
import { SongsTable } from "./songs-table";

/**
 * Uma lista de músicas numerada, com o favorito: em linhas no celular e em
 * tabela no desktop (pelo breakpoint do kit).
 */
export function SongList({
  label,
  songs,
}: {
  label: string;
  songs: readonly Song[];
}): ReactElement {
  const mobile = useResponsiveValue({ mobile: true }, { fallback: false });
  // Os favoritos ficam aqui até a sessão e o backend entrarem.
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const favorite = (song: Song) => (
    <FavoriteButton
      title={song.title}
      active={favorites.has(song.id)}
      onToggle={() => toggle(song.id)}
    />
  );
  const { formatPlural } = useFormat();
  return (
    <section className="flex flex-col gap-3">
      {/* O título à esquerda e o total à direita, nos dois tamanhos de tela. */}
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="text-heading">{label}</h2>
        <span className="text-meta text-muted-foreground tabular-nums">
          {formatPlural(songs.length, { one: "# música", other: "# músicas" })}
        </span>
      </header>
      {mobile ? (
        <List
          label={label}
          items={songs}
          getItemId={(song) => song.id}
          ordered
          renderItem={(song) => <SongRow song={song} actions={favorite(song)} />}
        />
      ) : (
        <SongsTable label={label} songs={songs} actions={favorite} />
      )}
    </section>
  );
}
