import { cn } from "@geminexus/reactify/helpers";
import { ChevronDownIcon } from "lucide-react";
import type { ComponentProps } from "react";

/**
 * O recolhido do texto corrido ("Qual camada usar"), com o desenho do
 * "Quando usar" das páginas de componente. É o `<details>` nativo: abre no
 * teclado e a busca do navegador acha o texto fechado. No `.md` da página, o
 * título e o conteúdo ficam como texto.
 *
 * @example
 * import { Details, Summary } from "../../../app/site/details";
 * <Details>
 *   <Summary>Qual camada usar</Summary>
 *   …markdown…
 * </Details>
 */
export function Details({ className, ...props }: ComponentProps<"details">) {
  return (
    <details
      className={cn(
        "group my-4 rounded-lg border border-border [&>:not(summary)]:mx-3.5 [&>:last-child]:mb-3",
        className,
      )}
      {...props}
    />
  );
}

/** O título do `Details`, com a seta que vira ao abrir. */
export function Summary({ children, className, ...props }: ComponentProps<"summary">) {
  return (
    <summary
      className={cn(
        "flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3.5 text-ui font-semibold focus-visible:focus-outline [&::-webkit-details-marker]:hidden",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) group-open:rotate-180"
      />
    </summary>
  );
}
