import { cn } from "../lib/utils";
import { useKit } from "../lib/kit-provider";

/**
 * Indicador de carregando: o ícone `loading` dos `icons` do kit, girando. O
 * tamanho vai no `<svg>` (`[&_svg]:size-*`; padrão 16px).
 *
 * Primitivo: para um botão que carrega, use o `loading` do `Button` do kit;
 * para uma região que carrega, o `Skeleton` ou o `QueryState`. Use o
 * primitivo para um indicador solto.
 */
function Spinner({ className, ...props }: React.ComponentProps<"span">) {
  const { icons, messages } = useKit();
  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label={messages.loading}
      className={cn(
        "inline-flex shrink-0 animate-spin items-center justify-center [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {icons.loading}
    </span>
  );
}

export { Spinner };
