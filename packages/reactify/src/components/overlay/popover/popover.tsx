import type { ReactElement, ReactNode } from "react";

import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import {
  Popover as PopoverRoot,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../../../primitives/popover";

export interface PopoverProps {
  /** O botão que abre o popover. */
  trigger: ReactElement;
  /** Nome acessível do painel; também aparece como título. */
  title: string;
  /** Frase de apoio sob o título. */
  description?: string;
  /** Conteúdo do painel, abaixo do título. */
  children?: ReactNode;
  /** Lado do botão em que o painel abre (troca sozinho sem espaço). Padrão: `bottom`. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alinhamento do painel no lado escolhido. Padrão: `start`. */
  align?: "start" | "center" | "end";
  /** Controlado. Sem `open`, o popover guarda o próprio estado. */
  open?: boolean;
  /** Recebe o pedido de abrir ou fechar (clique, Esc, clique fora). */
  onOpenChange?: (open: boolean) => void;
  /** Classes extras no painel (o popup); vencem as do kit no merge. */
  className?: string;
  /**
   * Classes por parte (`popoverParts`): `header`, `title` e `description`.
   * A parte que não aparece (a descrição sem texto) não recebe classe.
   */
  classNames?: ClassNames<PopoverPart>;
}

/** As partes do Popover que aceitam classe em `classNames`. */
export const popoverParts = ["header", "title", "description"] as const;
export type PopoverPart = (typeof popoverParts)[number];

/**
 * Painel flutuante ancorado a um botão, com título e descrição opcional.
 *
 * Partes (`popoverParts`): `header` (o cabeçalho), `title` e `description`.
 * O painel segue no `className`. Na chave `Popover` do
 * `KitProvider.defaults` e do `KitDefaults`, `className` e `classNames`
 * somam às da instância.
 */
export function Popover(allProps: PopoverProps) {
  const {
    trigger,
    title,
    description,
    children,
    side = "bottom",
    align = "start",
    open,
    onOpenChange,
    className,
    classNames,
  } = useKitDefaults("Popover", allProps);
  return (
    <PopoverRoot open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        side={side}
        align={align}
        className={cn("max-w-[calc(100vw-2rem)]", className)}
      >
        <PopoverHeader className={classNames?.header}>
          <PopoverTitle className={cn("text-ui", classNames?.title)}>{title}</PopoverTitle>
          {description && (
            <PopoverDescription className={cn("text-meta", classNames?.description)}>
              {description}
            </PopoverDescription>
          )}
        </PopoverHeader>
        {children}
      </PopoverContent>
    </PopoverRoot>
  );
}
