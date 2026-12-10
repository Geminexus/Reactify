import {
  useContext,
  useRef,
  type ComponentPropsWithRef,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { withOpenOnClick, type TriggerElement } from "../../../lib/trigger";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import {
  Tooltip as TooltipRoot,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  tooltipContentParts,
} from "../../../primitives/tooltip";

import { defaultTooltipDelay, TooltipGroupContext } from "./tooltip-group";

/** As partes do Tooltip que aceitam classe em `classNames`: as do `TooltipContent`. */
export const tooltipParts = tooltipContentParts;
export type TooltipPart = (typeof tooltipParts)[number];

export interface TooltipOwnProps {
  /** Texto curto que complementa o elemento (nunca a única forma de ler algo essencial). */
  content: ReactNode;
  /** O elemento que recebe o foco ou o mouse; um só, interativo. */
  children: ReactElement;
  /** Lado do elemento em que o tooltip abre (troca sozinho sem espaço). Padrão: `top`. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alinhamento do balão no lado escolhido. Padrão: `center`. */
  align?: "start" | "center" | "end";
  /**
   * Atraso, em ms, entre o mouse chegar ao elemento e a dica abrir. Padrão:
   * 300. É comportamento, não animação: as durações de animação seguem só os
   * tokens. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma
   * abrir, a vizinha abre na hora. Não vale para o `TruncatedText`
   * (constante própria).
   */
  delay?: number;
  /**
   * Desliga a dica sem tirar o elemento da árvore: quem alterna a dica (o
   * item do rail recolhido e expandido) mantém o elemento, e o foco, no lugar.
   */
  disabled?: boolean;
  /** Controlado. Sem `open`, a dica guarda o próprio estado. */
  open?: boolean;
  /** Estado inicial sem `open`. Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (mouse, foco, clique com `openOnClick`, Esc, clique fora). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Abre também no clique e no toque, onde não há hover. O `onClick` do
   * elemento continua valendo. Padrão: `false` (o clique fecha a dica).
   */
  openOnClick?: boolean;
  /**
   * Classes extras no balão; vencem as do kit no merge. Cor e estilo vão
   * aqui, com tokens: `bg-primary text-primary-foreground`.
   */
  className?: string;
  /**
   * Classes por parte (`tooltipParts`): `arrow`, a seta. Acompanhe a cor do
   * balão: `bg-primary fill-primary`.
   */
  classNames?: ClassNames<TooltipPart>;
}

/**
 * As props do `Tooltip`: as próprias e as nativas de `div`, que vão ao balão
 * (a raiz, em portal), com a `ref`. O `children` é o elemento que abre a dica.
 */
export interface TooltipProps
  extends Omit<ComponentPropsWithRef<"div">, keyof TooltipOwnProps>, TooltipOwnProps {}

/**
 * Dica ao passar o mouse ou focar. Funciona solta (traz o provider) e,
 * dentro do `KitProvider`, usa o provider dele, que agrupa as dicas.
 * As props nativas (`id`, `aria-*`, eventos) e a `ref` vão ao balão.
 * Na chave `Tooltip` do `KitProvider.defaults` e do `KitDefaults`, `delay` e
 * `align` valem como padrão (a instância vence) e `className` e `classNames`
 * somam às da instância.
 *
 * @example
 * <Tooltip content="Baixar a nota fiscal"><Button aria-label="Baixar" /></Tooltip>
 */
export function Tooltip(allProps: TooltipProps) {
  const {
    content,
    children,
    side = "top",
    align = "center",
    delay = defaultTooltipDelay,
    disabled = false,
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    openOnClick = false,
    className,
    classNames,
    ...rootProps
  } = useKitDefaults("Tooltip", allProps);
  const grouped = useContext(TooltipGroupContext) !== null;
  // O tipo do último ponteiro no elemento: no toque não há hover, e o fechar
  // por hover que o navegador emula logo depois do toque não conta.
  const pointer = useRef<string | undefined>(undefined);
  const notePointer = (event: PointerEvent) => {
    pointer.current = event.pointerType;
  };
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "Tooltip.open",
  });
  const trigger = openOnClick
    ? withOpenOnClick(children as TriggerElement, () => setOpen(true))
    : children;
  const tooltip = (
    <TooltipRoot
      disabled={disabled}
      open={open}
      onOpenChange={(next, details) => {
        // Só com `openOnClick`, o único caso em que o toque abre a dica.
        const touchHover = details.reason === "trigger-hover" && pointer.current === "touch";
        if (openOnClick && !next && touchHover) return;
        setOpen(next);
      }}
    >
      <TooltipTrigger
        render={trigger}
        delay={delay}
        closeOnClick={!openOnClick}
        onPointerEnter={notePointer}
        onPointerDown={notePointer}
      />
      <TooltipContent
        {...rootProps}
        // A raiz do Tooltip (o primitivo marcaria `tooltip-content`).
        data-slot="tooltip"
        side={side}
        align={align}
        // O `Kbd` lê o balão do primitivo (`tooltip-content`) para o tom: aqui
        // o mesmo tom vem do balão, já que a raiz tem o nome da peça.
        className={cn(
          "**:data-[slot=kbd]:bg-background/20 **:data-[slot=kbd]:text-background dark:**:data-[slot=kbd]:bg-background/10",
          className,
        )}
        classNames={classNames}
      >
        {content}
      </TooltipContent>
    </TooltipRoot>
  );
  return grouped ? tooltip : <TooltipProvider delay={delay}>{tooltip}</TooltipProvider>;
}
