import { cn } from "../../../lib/utils";

// As classes do grupo de botões encostados. Interno: o `ButtonGroup` e o
// `SplitButton` usam as mesmas.

// Os botões do grupo são os filhos diretos com o `data-slot` do `Button`; o
// irmão `sr-only` do motivo do desabilitado não tem `data-slot` e fica de fora.
// Os cantos de dentro ficam retos e os botões se sobrepõem em 1px: o fio é um
// só. Entre dois botões de fundo cheio, o fio é da cor da superfície em volta
// (`--surface`; fora de um cartão, o fundo da página); entre dois `text`, o
// fio da borda. As classes vão por extenso: nenhum nome de classe é montado.
const joinClasses = {
  horizontal: cn(
    "[&>[data-slot=button]~[data-slot=button]]:-ms-px [&>[data-slot=button]~[data-slot=button]]:rounded-s-none",
    "[&>[data-slot=button]:has(~[data-slot=button])]:rounded-e-none",
    "[&>[data-slot=button]:is([data-variant=flat],[data-variant=tonal],[data-variant=solo])~[data-slot=button]:is([data-variant=flat],[data-variant=tonal],[data-variant=solo])]:border-s-surface",
    "[&>[data-slot=button][data-variant=text]~[data-slot=button][data-variant=text]]:border-s-border",
  ),
  vertical: cn(
    "flex-col [&>[data-slot=button]]:w-full",
    "[&>[data-slot=button]~[data-slot=button]]:-mt-px [&>[data-slot=button]~[data-slot=button]]:rounded-t-none",
    "[&>[data-slot=button]:has(~[data-slot=button])]:rounded-b-none",
    "[&>[data-slot=button]:is([data-variant=flat],[data-variant=tonal],[data-variant=solo])~[data-slot=button]:is([data-variant=flat],[data-variant=tonal],[data-variant=solo])]:border-t-surface",
    "[&>[data-slot=button][data-variant=text]~[data-slot=button][data-variant=text]]:border-t-border",
  ),
} as const;

// O botão sob o ponteiro, com o menu aberto ou marcado sobe, e o que tem o
// foco sobe mais: a borda e o contorno de foco aparecem inteiros.
const raiseClasses =
  "[&>[data-slot=button]:hover]:z-1 [&>[data-slot=button][aria-expanded=true]]:z-1 [&>[data-slot=button][data-pressed]]:z-1 [&>[data-slot=button]:focus-visible]:z-2";

// Com `block`, os botões dividem a largura por igual.
const blockClasses =
  "[&>[data-slot=button]]:min-w-0 [&>[data-slot=button]]:flex-1 [&>[data-slot=button]]:basis-0";

/** As classes da raiz de um grupo de botões encostados, no sentido dado. */
export function buttonGroupClass(orientation: "horizontal" | "vertical", block: boolean): string {
  return cn(
    "items-stretch",
    block ? "flex w-full" : "inline-flex w-fit max-w-full",
    joinClasses[orientation],
    raiseClasses,
    block && orientation === "horizontal" && blockClasses,
  );
}
