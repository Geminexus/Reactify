import { cn } from "@geminexus/reactify/helpers";
import { useCallback, useState } from "react";

import { useThemeTokens } from "./use-theme-tokens";

// Os blocos vivos da página de Tipografia (`content/<idioma>/estilos/tipografia.mdx`):
// as amostras vêm do MDX; os números, do CSS em vigor.

/** Um papel da escala: o nome do token e a frase escrita nele. */
export interface TypeRole {
  role:
    | "display"
    | "heading"
    | "title"
    | "body"
    | "meta"
    | "ui"
    | "label"
    | "count"
    | "code"
    | "caption";
  sample: string;
}

// Classes literais: o Tailwind só gera o que enxerga escrito no código.
const roleClass: Record<TypeRole["role"], string> = {
  display: "text-display",
  heading: "text-heading",
  title: "text-title",
  body: "text-body",
  meta: "text-meta",
  ui: "text-ui",
  label: "text-label",
  count: "text-count",
  code: "text-code",
  caption: "text-caption uppercase",
};

const PROPS = ["", "--line-height", "--font-weight"] as const;

/** A escala por papel: cada amostra no papel que descreve, com tamanho, linha e peso do CSS. */
export function TypeScale({ roles }: { roles: readonly TypeRole[] }) {
  const tokens = useThemeTokens(roles.flatMap(({ role }) => PROPS.map((p) => `text-${role}${p}`)));
  return (
    <div className="not-prose my-4 flex flex-col">
      {roles.map(({ role, sample }) => (
        <div
          key={role}
          className="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[11rem_1fr] sm:gap-4"
        >
          <div className="flex flex-col">
            <code className="font-mono text-meta text-foreground">text-{role}</code>
            <span className="font-mono text-meta text-muted-foreground tabular-nums">
              {tokens[`text-${role}`] || "…"} / {tokens[`text-${role}--line-height`] || "…"}
              {tokens[`text-${role}--font-weight`] ? (
                <>
                  {" / "}
                  <RenderedWeight className={roleClass[role]} />
                </>
              ) : null}
            </span>
          </div>
          <p className={cn("m-0 min-w-0 [overflow-wrap:anywhere]", roleClass[role])}>{sample}</p>
        </div>
      ))}
    </div>
  );
}

// O peso do papel pode ser uma conta sobre os `--font-weight-*`: mostra o
// número que a amostra recebe de fato.
function RenderedWeight({ className }: { className: string }) {
  const [weight, setWeight] = useState("");
  const probe = useCallback((element: HTMLSpanElement | null) => {
    if (element) setWeight(getComputedStyle(element).fontWeight);
  }, []);
  return (
    <>
      <span ref={probe} aria-hidden className={cn(className, "hidden")} />
      {weight}
    </>
  );
}

/** As duas famílias do kit, com o valor da variável e uma amostra. */
export function FontFamilies({ sans, mono }: { sans: string; mono: string }) {
  const tokens = useThemeTokens(["font-sans", "font-mono"]);
  const families = [
    { name: "font-sans", className: "font-sans", sample: sans },
    { name: "font-mono", className: "font-mono", sample: mono },
  ];
  return (
    <div className="not-prose my-4 grid gap-3 sm:grid-cols-2">
      {families.map((family) => (
        <div
          key={family.name}
          className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-card p-4"
        >
          <code className="font-mono text-meta text-foreground">--{family.name}</code>
          <span className="font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground">
            {tokens[family.name] || "…"}
          </span>
          <p className={cn("m-0 mt-2 text-heading", family.className)}>{family.sample}</p>
        </div>
      ))}
    </div>
  );
}
