import type { ReactElement, ReactNode } from "react";

import { ListItem, TruncatedText, useFormat } from "@geminexus/reactify";

import type { Song } from "../types";
import { SongCode } from "./song-code";
import { SongCover } from "./song-cover";

export interface SongRowProps {
  song: Song;
  /** Mostra o código do sistema escolhido na direita. Padrão `true`. */
  showCode?: boolean;
  /** Ação na ponta direita (o favorito, tirar da fila). */
  actions?: ReactNode;
  onClick?: () => void;
  href?: string;
}

// O número da posição (na List com `ordered`) em cartaz, estreito e no meio
// da linha; a capa um pouco menor, para sobrar texto. Fora do componente: o
// mesmo objeto em todas as linhas.
const rowClassNames = {
  position:
    "-me-1.5 w-5 text-center font-display text-[length:calc(1.125rem*var(--kit-scale))] text-muted-foreground tabular-nums",
  cover: "size-[calc(var(--spacing)*12.5)]",
  actions: "row-span-full self-center",
};

/**
 * A linha de música do app (lista, busca, recentes): capa, título, artista com
 * as vezes cantada e, na direita, o código no sistema escolhido com o pacote.
 * É um `ListItem` do kit: entra solto ou no `renderItem` da `List`.
 */
export function SongRow({
  song,
  showCode = true,
  actions,
  onClick,
  href,
}: SongRowProps): ReactElement {
  const { formatNumber } = useFormat();
  return (
    <ListItem
      title={<TruncatedText text={song.title} />}
      textValue={song.title}
      description={
        <TruncatedText text={`${song.artist} · ${formatNumber("compact", song.plays)} cantadas`} />
      }
      cover={<SongCover id={song.id} hue={song.hue} src={song.coverUrl} />}
      metaLayout="column"
      meta={showCode ? <SongCode song={song} /> : undefined}
      classNames={rowClassNames}
      actions={actions}
      onClick={onClick}
      href={href}
    />
  );
}
