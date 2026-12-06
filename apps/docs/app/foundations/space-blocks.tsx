import { spaceScale, type SpaceToken } from "@geminexus/reactify";
import { useCallback, useState } from "react";

// Os blocos vivos da página de Espaçamento (`content/<idioma>/estilos/espacamento.mdx`):
// cada número é medido no DOM, nunca copiado.

const RADII = ["xs", "sm", "md", "lg", "xl"] as const;
const SHADOWS = ["xs", "sm", "md", "lg"] as const;

// Classes literais: o Tailwind só gera o que enxerga escrito no código.
const radiusClass: Record<(typeof RADII)[number], string> = {
  xs: "rounded-xs",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
};
const shadowClass: Record<(typeof SHADOWS)[number], string> = {
  xs: "shadow-xs",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
};

/** Mede o elemento depois de montar: o número mostrado é o do CSS. */
function useMeasured(read: (element: HTMLElement) => string) {
  const [value, setValue] = useState("");
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (element) setValue(read(element));
    },
    [read],
  );
  return { ref, value };
}

const readWidth = (element: HTMLElement) =>
  `${Math.round(element.getBoundingClientRect().width)}px`;
const readRadius = (element: HTMLElement) => getComputedStyle(element).borderTopLeftRadius;

function SpaceStep({ token }: { token: SpaceToken }) {
  const { ref, value } = useMeasured(readWidth);
  return (
    <li className="grid grid-cols-[3.5rem_2.5rem_1fr] items-center gap-3">
      <code className="font-mono text-meta text-foreground">{token}</code>
      <span className="text-meta text-muted-foreground tabular-nums">{value || "…"}</span>
      <span
        ref={ref}
        aria-hidden
        className="h-4 rounded-xs bg-brand"
        style={{ width: `calc(var(--spacing) * ${spaceScale[token]})` }}
      />
    </li>
  );
}

/** A escala de espaço do kit (`SpaceToken`), a do `gap` da `Row` e da `Stack`. */
export function SpaceScale() {
  const tokens = Object.keys(spaceScale) as SpaceToken[];
  return (
    <ul className="not-prose m-0 my-4 flex list-none flex-col gap-2 p-0">
      {tokens.map((token) => (
        <SpaceStep key={token} token={token} />
      ))}
    </ul>
  );
}

function RadiusSample({ size }: { size: (typeof RADII)[number] }) {
  const { ref, value } = useMeasured(readRadius);
  return (
    <li className="flex flex-col items-center gap-1">
      <span
        ref={ref}
        aria-hidden
        className={`size-16 border border-border bg-secondary ${radiusClass[size]}`}
      />
      <code className="mt-1 font-mono text-meta text-foreground">rounded-{size}</code>
      <span className="text-meta text-muted-foreground tabular-nums">{value || "…"}</span>
    </li>
  );
}

/** Os raios do kit, medidos no DOM. */
export function RadiusScale() {
  return (
    <ul className="not-prose m-0 my-4 flex list-none flex-wrap gap-6 p-0">
      {RADII.map((size) => (
        <RadiusSample key={size} size={size} />
      ))}
    </ul>
  );
}

/** As sombras do kit, na cor de tinta do tema em vigor. */
export function ShadowScale() {
  return (
    <ul className="not-prose m-0 my-4 flex list-none flex-wrap gap-6 p-2">
      {SHADOWS.map((size) => (
        <li key={size} className="flex flex-col items-center gap-2">
          <span aria-hidden className={`size-16 rounded-md bg-card ${shadowClass[size]}`} />
          <code className="font-mono text-meta text-foreground">shadow-{size}</code>
        </li>
      ))}
    </ul>
  );
}
