import type { MouseEvent, ReactNode } from "react";
import { CircleAlertIcon } from "lucide-react";

import type { FieldBoxStyle, FieldVariant } from "../field-types";
import { densityClass, roundedClass, roundedTopClass } from "../../../foundations/vocabulary";
import { IconSlot } from "../../../lib/icon-slot";
import { cn } from "../../../lib/utils";
import { Field, FieldDescription, FieldLabel, FieldTitle } from "../../../primitives/field";

export const helpId = (id: string) => `${id}-help`;
export const errorId = (id: string) => `${id}-error`;
export const labelId = (id: string) => `${id}-label`;

/** `aria-describedby` do controle: a ajuda e, se houver, o erro. */
export function describedBy(id: string, help?: string, error?: string) {
  return [help && helpId(id), error && errorId(id)].filter(Boolean).join(" ") || undefined;
}

/**
 * Marca o controle principal dentro da `FieldBox`: o foco nele acende o anel
 * da moldura, e o clique no ícone ou na borda leva o foco até ele.
 */
export const fieldControlAttr = { "data-field-control": "" } as const;

/**
 * Tira do controle a caixa própria (fio, fundo, sombra, anel, raio e altura)
 * para ele preencher a `FieldBox`, que passa a desenhar a moldura. O padding
 * interno do controle fica: é ele que afasta o texto da borda e do ícone.
 */
export const fieldControlClass =
  "h-auto min-w-0 flex-1 self-stretch rounded-none border-0 bg-transparent text-body shadow-none outline-none focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent";

// Foco e erro acendem a moldura inteira. O anel só segue o controle marcado,
// para um botão interno (passo do número, limpar do autocomplete) não
// acender a moldura junto com o anel dele.
const boxBaseClass =
  "group/field-box flex w-full min-w-0 items-stretch rounded-sm border transition-[color,box-shadow] has-[[data-field-control]:focus-visible]:border-ring has-[[data-field-control]:focus-visible]:ring-3 has-[[data-field-control]:focus-visible]:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40";

// `outlined` é a moldura de sempre: fio de campo em volta, sombra assentada.
// `filled` tinge o fundo com `muted` e deixa só o fio de baixo, em
// `muted-foreground` (o `input` não chega a 3:1 sobre `muted`), com os cantos
// de baixo retos para o fio não se curvar. Texto, placeholder, fio e anel de
// foco sobre `muted` estão em `contrast.test.ts`, nos dois temas.
const boxVariantClasses: Record<FieldVariant, string> = {
  outlined: "border-input bg-transparent shadow-xs dark:bg-input/30",
  filled: "rounded-b-none border-transparent border-b-muted-foreground bg-muted",
};

// Clique fora de um controle interativo (no ícone, na borda) leva o foco ao
// controle marcado; o clique num botão ou campo interno segue com ele.
function focusControl(event: MouseEvent<HTMLDivElement>) {
  if (event.target instanceof Element && event.target.closest("button, input, textarea, a")) return;
  event.currentTarget.querySelector<HTMLElement>("[data-field-control]")?.focus();
}

/** As props de moldura de uma config de campo. */
export function fieldBoxStyle({
  variant,
  density,
  rounded,
  prependIcon,
  appendIcon,
}: FieldBoxStyle): FieldBoxStyle {
  return { variant, density, rounded, prependIcon, appendIcon };
}

/**
 * Moldura do controle de um campo de texto: fio, fundo, raio, altura da
 * densidade, anel de foco e de erro, e os ícones antes e depois do controle.
 * O controle dentro dela leva `fieldControlAttr` e `fieldControlClass`. O
 * rótulo continua no `FieldFrame`, ligado ao controle pelo `id`.
 */
export function FieldBox({
  variant = "outlined",
  density = "default",
  rounded,
  prependIcon,
  appendIcon,
  className,
  children,
}: FieldBoxStyle & { className?: string; children: ReactNode }) {
  return (
    <div
      data-slot="field-box"
      data-variant={variant}
      onClick={focusControl}
      className={cn(
        boxBaseClass,
        boxVariantClasses[variant],
        densityClass(density, "field"),
        // No `filled`, o raio pedido vale só em cima: o fio de baixo segue reto.
        rounded && (variant === "filled" ? roundedTopClass(rounded) : roundedClass(rounded)),
        className,
      )}
    >
      {prependIcon && <IconSlot className="pl-2.5 text-muted-foreground">{prependIcon}</IconSlot>}
      {children}
      {appendIcon && <IconSlot className="pr-2.5 text-muted-foreground">{appendIcon}</IconSlot>}
    </div>
  );
}

export function FieldErrorText({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p
      id={errorId(id)}
      className="flex items-start gap-1.5 text-ui text-destructive"
      data-slot="field-error"
    >
      <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span className="break-words">{error}</span>
    </p>
  );
}

interface FieldFrameProps {
  id: string;
  label: string;
  help?: string;
  error?: string;
  /**
   * `control`: `<label for>` aponta para o controle. `group`: o rótulo é um
   * título com id (`labelId`), que o grupo (radio, slider) usa em
   * `aria-labelledby`. `none`: o controle traz o próprio rótulo (checkbox, switch).
   */
  labelMode?: "control" | "group" | "none";
  children: ReactNode;
  className?: string;
}

/**
 * Casca de um campo: rótulo, controle, ajuda e erro (ícone + texto). Nos
 * campos de texto, o controle vai dentro de uma `FieldBox`.
 */
export function FieldFrame({
  id,
  label,
  help,
  error,
  labelMode = "control",
  children,
  className,
}: FieldFrameProps) {
  return (
    <Field data-invalid={!!error || undefined} className={cn("gap-2", className)}>
      {labelMode === "control" && (
        <FieldLabel htmlFor={id} className="text-ui text-foreground">
          {label}
        </FieldLabel>
      )}
      {labelMode === "group" && (
        <FieldTitle id={labelId(id)} className="text-ui text-foreground">
          {label}
        </FieldTitle>
      )}
      {children}
      {help && (
        <FieldDescription id={helpId(id)} className="text-ui">
          {help}
        </FieldDescription>
      )}
      <FieldErrorText id={id} error={error} />
    </Field>
  );
}
