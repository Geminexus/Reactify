import { cn } from "../lib/utils";

/**
 * Primitivo: um bloco que pulsa no lugar do conteúdo. Prefira o `Skeleton` de
 * `components/feedback/skeleton`, com presets (`text`, `list`, `card`,
 * `table`) e o anúncio "Carregando"; use o primitivo para a forma exata de
 * uma peça própria.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-skeleton", className)}
      {...props}
    />
  );
}

export { Skeleton };
