import { useEffect, useRef, useState } from "react";

const STEPS = [1, 2, 3, 4, 6, 8, 12, 16] as const;
const RADII = ["xs", "sm", "md", "lg", "xl"] as const;
const SHADOWS = ["xs", "sm", "md", "lg"] as const;

// Classes literais: o Tailwind só gera o que enxerga escrito no código.
const WIDTH_CLASS: Record<(typeof STEPS)[number], string> = {
  1: "w-1",
  2: "w-2",
  3: "w-3",
  4: "w-4",
  6: "w-6",
  8: "w-8",
  12: "w-12",
  16: "w-16",
};
const RADIUS_CLASS: Record<(typeof RADII)[number], string> = {
  xs: "rounded-xs",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
};
const SHADOW_CLASS: Record<(typeof SHADOWS)[number], string> = {
  xs: "shadow-xs",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
};

/** Mede o elemento renderizado, para o px mostrado ser o do CSS e não um número copiado. */
function useMeasure<T extends HTMLElement>(
  read: (style: CSSStyleDeclaration, rect: DOMRect) => string,
) {
  const ref = useRef<T>(null);
  const [value, setValue] = useState("");
  useEffect(() => {
    if (ref.current)
      setValue(read(getComputedStyle(ref.current), ref.current.getBoundingClientRect()));
  }, [read]);
  return { ref, value };
}

const readWidth = (_: CSSStyleDeclaration, rect: DOMRect) => `${rect.width}px`;
const readRadius = (style: CSSStyleDeclaration) => style.borderTopLeftRadius;

function SpaceStep({ step }: { step: (typeof STEPS)[number] }) {
  const { ref, value } = useMeasure<HTMLDivElement>(readWidth);
  return (
    <div className="flex items-center gap-3">
      <code className="w-12 font-mono text-meta">{step}</code>
      <div ref={ref} className={`h-4 bg-brand ${WIDTH_CLASS[step]}`} />
      <span className="text-meta tabular-nums text-muted-foreground">{value}</span>
    </div>
  );
}

function RadiusSample({ size }: { size: (typeof RADII)[number] }) {
  const { ref, value } = useMeasure<HTMLDivElement>(readRadius);
  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={ref} className={`size-16 border border-border bg-muted ${RADIUS_CLASS[size]}`} />
      <code className="font-mono text-meta">rounded-{size}</code>
      <span className="text-meta tabular-nums text-muted-foreground">{value}</span>
    </div>
  );
}

/** Degraus da escala de espaçamento do Tailwind (`w-1` = 4px), medidos no DOM. */
export function SpacingScale() {
  return (
    <div className="sb-unstyled flex flex-col gap-2">
      {STEPS.map((step) => (
        <SpaceStep key={step} step={step} />
      ))}
    </div>
  );
}

/** Raios do kit, medidos no DOM. */
export function RadiusScale() {
  return (
    <div className="sb-unstyled flex flex-wrap gap-6">
      {RADII.map((size) => (
        <RadiusSample key={size} size={size} />
      ))}
    </div>
  );
}

/** Sombras do kit, na cor de tinta do tema ativo. */
export function ShadowScale() {
  return (
    <div className="sb-unstyled flex flex-wrap gap-6 p-2">
      {SHADOWS.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <div className={`size-16 rounded-md bg-card ${SHADOW_CLASS[size]}`} />
          <code className="font-mono text-meta">shadow-{size}</code>
        </div>
      ))}
    </div>
  );
}
