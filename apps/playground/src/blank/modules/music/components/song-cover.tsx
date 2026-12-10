import type { ReactElement } from "react";

import { Image } from "@geminexus/reactify";

/**
 * A capa da música: a imagem, quando há, sobre a capa gerada pelo matiz (que
 * fica também como reserva se a imagem falhar).
 */
export function SongCover({ hue, src }: { hue: number; src?: string }): ReactElement {
  const generated = (
    <span
      aria-hidden
      className="relative block size-full overflow-hidden"
      style={{ background: `hsl(${hue} 38% 24%)` }}
    >
      <span
        className="absolute -right-[12%] -bottom-[12%] size-[58%] rounded-full"
        style={{ background: `hsl(${hue} 58% 66%)` }}
      />
    </span>
  );
  if (!src) return generated;
  return <Image src={src} alt="" fallback={generated} className="size-full" />;
}
