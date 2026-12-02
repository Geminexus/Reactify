import { useCallback, useState } from "react";

import { useThemeTokens } from "./use-theme-tokens";

// Cada amostra se escreve no próprio papel: diz para que ele serve.
const ROLES = [
  { role: "display", cls: "text-display", sample: "Display: o título da página" },
  { role: "heading", cls: "text-heading", sample: "Heading: o título de uma seção" },
  { role: "title", cls: "text-title", sample: "Title: o título de um cartão ou item" },
  {
    role: "body",
    cls: "text-body",
    sample: "Body: o texto corrido, como esta frase que explica uma tela inteira.",
  },
  { role: "meta", cls: "text-meta", sample: "Meta: dado secundário, como atualizado há 3 minutos" },
  { role: "ui", cls: "text-ui", sample: "UI: rótulo de botão e campo" },
  { role: "caption", cls: "text-caption uppercase", sample: "Caption: carimbo" },
] as const;

const PROPS = ["", "--line-height", "--letter-spacing", "--font-weight"] as const;

/** Escala tipográfica por papel: tamanho, linha, espaçamento e peso lidos do CSS. */
export function TypeScale() {
  const names = ROLES.flatMap(({ role }) => PROPS.map((prop) => `text-${role}${prop}`));
  const tokens = useThemeTokens(names);
  return (
    <div className="sb-unstyled flex flex-col gap-4">
      {ROLES.map(({ role, cls, sample }) => (
        <div key={role} className="grid gap-1 border-b border-border pb-3 sm:grid-cols-[12rem_1fr]">
          <div>
            <code className="font-mono text-meta">text-{role}</code>
            <div className="text-caption font-mono normal-case tracking-normal text-muted-foreground tabular-nums">
              {tokens[`text-${role}`]} / {tokens[`text-${role}--line-height`]}
              {tokens[`text-${role}--font-weight`] ? (
                <>
                  {" / "}
                  <RenderedWeight cls={cls} />
                </>
              ) : (
                ""
              )}
            </div>
          </div>
          <div className={cls}>{sample}</div>
        </div>
      ))}
    </div>
  );
}

// O peso do papel pode ser uma conta sobre os `--font-weight-*` (o `heading`
// fica entre semibold e bold): mostra o número que a amostra recebe.
function RenderedWeight({ cls }: { cls: string }) {
  const [weight, setWeight] = useState("");
  const probe = useCallback((element: HTMLSpanElement | null) => {
    if (element) setWeight(getComputedStyle(element).fontWeight);
  }, []);
  return (
    <>
      <span ref={probe} aria-hidden className={`${cls} hidden`} />
      {weight}
    </>
  );
}

/** As duas famílias do kit, com o valor da variável e uma amostra. */
export function FontFamilies() {
  const tokens = useThemeTokens(["font-sans", "font-mono"]);
  return (
    <div className="sb-unstyled grid gap-3 sm:grid-cols-2">
      <div className="rounded-md border border-border p-3">
        <code className="font-mono text-meta">--font-sans</code>
        <p className="text-caption font-mono normal-case tracking-normal text-muted-foreground">
          {tokens["font-sans"]}
        </p>
        <p className="font-sans text-heading">Aa Bb Cc 0123456789</p>
      </div>
      <div className="rounded-md border border-border p-3">
        <code className="font-mono text-meta">--font-mono</code>
        <p className="text-caption font-mono normal-case tracking-normal text-muted-foreground">
          {tokens["font-mono"]}
        </p>
        <p className="font-mono text-heading">ped_8f3a21 0123</p>
      </div>
    </div>
  );
}
