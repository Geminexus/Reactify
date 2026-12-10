import type { ReactElement, ReactNode } from "react";

import { ListItem, TruncatedText, useFormat } from "@geminexus/reactify";

import { useCodeSystem } from "../code-system/code-system";
import type { Song } from "../types";
import { SongCover } from "./song-cover";

export interface SongRowProps {
  song: Song;
  /** Mostra o código do sistema escolhido na direita. Padrão `true`. */
  showCode?: boolean;
  /** Botões na ponta (favoritar, tirar da fila). */
  actions?: ReactNode;
  onClick?: () => void;
  href?: string;
}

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
  const { system } = useCodeSystem();
  const code = song.codes[system.value];
  return (
    <ListItem
      title={<TruncatedText text={song.title} />}
      textValue={song.title}
      description={
        <TruncatedText text={`${song.artist} · ${formatNumber("compact", song.plays)} cantadas`} />
      }
      cover={<SongCover hue={song.hue} src={song.coverUrl} />}
      metaLayout="column"
      meta={
        showCode ? (
          <>
            <div className="font-display text-title text-(--code-accent) tabular-nums">
              {code?.code ?? "—"}
            </div>
            <div className="text-meta text-muted-foreground">{code?.pack ?? ""}</div>
          </>
        ) : undefined
      }
      // O número da posição (na List com `ordered`) em cartaz, no meio da linha.
      classNames={{
        position:
          "w-6 self-center text-center font-display text-title text-muted-foreground tabular-nums",
      }}
      actions={actions}
      onClick={onClick}
      href={href}
    />
  );
}
