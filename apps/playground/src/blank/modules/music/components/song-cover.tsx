import type { ReactElement } from "react";

import { Image } from "@geminexus/reactify";

import { GeneratedArt } from "../../../core/ui/generated-art";

/**
 * A capa da música: a imagem, quando há, sobre a arte gerada pelo id e pelo
 * matiz (que fica também como reserva se a imagem falhar).
 */
export function SongCover({
  id,
  hue,
  src,
}: {
  id: string;
  hue: number;
  src?: string;
}): ReactElement {
  const generated = <GeneratedArt seed={id} hue={hue} />;
  if (!src) return generated;
  return <Image src={src} alt="" fallback={generated} className="size-full" />;
}
