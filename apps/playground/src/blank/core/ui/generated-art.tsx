import type { ReactElement } from "react";

/** As formas da arte gerada. */
export const generatedArtVariants = [
  "corner",
  "half",
  "split",
  "ring",
  "bars",
  "triangle",
  "pair",
  "diamond",
] as const;
export type GeneratedArtVariant = (typeof generatedArtVariants)[number];

// Um número estável a partir do texto: a mesma semente sorteia sempre a mesma forma.
function hash(seed: string): number {
  let value = 0;
  for (const char of seed) value = (value * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(value);
}

/**
 * A arte que ocupa o lugar de uma imagem que falta ou falhou (capa, foto):
 * fundo escuro e uma forma clara no mesmo matiz. A forma sai da `seed` (o id
 * do item), estável entre as telas; `variant` a fixa. Ocupa a caixa em volta.
 *
 * @example <GeneratedArt seed={song.id} hue={song.hue} />
 */
export function GeneratedArt({
  seed,
  hue,
  variant,
}: {
  seed: string;
  hue: number;
  variant?: GeneratedArtVariant;
}): ReactElement {
  const shape = variant ?? generatedArtVariants[hash(seed) % generatedArtVariants.length]!;
  const back = `hsl(${hue} 38% 24%)`;
  const front = `hsl(${hue} 58% 66%)`;
  const soft = `hsl(${hue} 46% 42%)`;
  return (
    <span aria-hidden className="relative block size-full overflow-hidden">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        // A casa da capa do `ListItem` dimensiona SVG como ícone (24px): a arte
        // ocupa a caixa inteira mesmo assim.
        className="absolute inset-0 size-full!"
      >
        <rect width="100" height="100" fill={back} />
        {shape === "corner" && <circle cx="92" cy="92" r="40" fill={front} />}
        {shape === "half" && <circle cx="50" cy="104" r="46" fill={front} />}
        {shape === "split" && <path d="M0 100 L100 0 L100 100 Z" fill={soft} />}
        {shape === "ring" && (
          <circle cx="50" cy="50" r="26" fill="none" stroke={front} strokeWidth="12" />
        )}
        {shape === "bars" && (
          <g fill={front}>
            <rect x="18" y="56" width="14" height="44" rx="7" />
            <rect x="43" y="34" width="14" height="66" rx="7" />
            <rect x="68" y="66" width="14" height="34" rx="7" />
          </g>
        )}
        {shape === "triangle" && <path d="M100 30 L100 100 L30 100 Z" fill={front} />}
        {shape === "pair" && (
          <g>
            <circle cx="32" cy="70" r="22" fill={soft} />
            <circle cx="70" cy="40" r="22" fill={front} />
          </g>
        )}
        {shape === "diamond" && <path d="M50 22 L78 50 L50 78 L22 50 Z" fill={front} />}
      </svg>
    </span>
  );
}
