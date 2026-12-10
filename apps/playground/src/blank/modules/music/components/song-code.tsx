import type { ReactElement } from "react";

import { useCodeSystem } from "../code-system/code-system";
import type { Song } from "../types";

/**
 * O código da música no sistema escolhido, em cartaz e na cor de destaque, com
 * o pacote menor e apagado embaixo.
 */
export function SongCode({ song }: { song: Song }): ReactElement {
  const { system } = useCodeSystem();
  const code = song.codes[system.value];
  return (
    <>
      <div className="font-display text-[length:calc(1.125rem*var(--kit-scale))] leading-tight text-(--code-accent) tabular-nums">
        {code?.code ?? "—"}
      </div>
      <div className="text-[length:calc(0.6875rem*var(--kit-scale))] text-muted-foreground/75">
        {code?.pack ?? ""}
      </div>
    </>
  );
}
