import type { ReactNode } from "react";

import type { FieldLabelPlacement } from "../field-types";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";

/*
 * O rótulo do campo: a marca de obrigatório e o lugar dele (`labelPlacement`).
 * Mora fora do `field-frame.tsx` só pelo tamanho.
 */

/**
 * O `labelPlacement` em vigor: o da config ou, sem ele, o padrão da chave
 * `Field` do `KitDefaults`; sem nenhum, `top`.
 */
export function useFieldLabelPlacement(
  labelPlacement: FieldLabelPlacement | undefined,
): FieldLabelPlacement {
  return useKitDefaults("Field", { labelPlacement }).labelPlacement ?? "top";
}

type RequiredMarkProps = { requiredMark?: "required" | "optional" | false };

/**
 * O texto do rótulo com a marca (`requiredMark` da chave `Field`): o
 * asterisco, decorativo e fora do nome acessível, nos obrigatórios
 * (`"required"`), ou o "(opcional)", que entra no nome acessível, nos que não
 * são (`"optional"`). Sem `required` (ou com o padrão `false`), devolve o
 * rótulo como veio. Vai dentro do `<label>` (ou do título do grupo). Com
 * `hidden`, o texto fica só para o leitor de tela (o rótulo próprio do
 * checkbox e do switch com `labelPlacement: "hidden"`).
 */
export function FieldLabelText({
  label,
  required,
  dimmed,
  hidden,
}: {
  label: ReactNode;
  required?: boolean;
  /** Esmaece o texto: o rótulo próprio do checkbox e do switch, que o primitivo do rótulo não cobre. */
  dimmed?: boolean;
  /** Só para o leitor de tela (`sr-only`). */
  hidden?: boolean;
}) {
  const { messages } = useKit();
  const { requiredMark = false } = useKitDefaults("Field", {} as RequiredMarkProps);
  let mark: ReactNode = null;
  if (required !== undefined && requiredMark === "required" && required) {
    mark = (
      <>
        {" "}
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </>
    );
  } else if (required === false && requiredMark === "optional") {
    // O espaço fica fora do `<span>` da marca: dentro dele, o nome acessível o descarta.
    mark = (
      <>
        {" "}
        <span className="text-muted-foreground">({messages.optionalMark})</span>
      </>
    );
  }
  if (!mark && !dimmed && !hidden) return <>{label}</>;
  return (
    <span className={cn(dimmed && "opacity-50", hidden && "sr-only") || undefined}>
      {label}
      {mark}
    </span>
  );
}
