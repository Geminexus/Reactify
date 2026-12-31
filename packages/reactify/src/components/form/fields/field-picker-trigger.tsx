import type { ReactNode, RefObject } from "react";

import { Button } from "../../actions/button/button";
import { IconSlot } from "../../../lib/icon-slot";
import { cn } from "../../../lib/utils";
import { PopoverTrigger } from "../../../primitives/popover";

/**
 * O botão de ícone que abre o painel de um campo com popover (calendário,
 * horários), no início da moldura. Com `inert` (somente leitura, desabilitado
 * ou campo sem painel), fica só o ícone, fora do Tab. Interno.
 */
export function FieldPickerTrigger({
  icon,
  label,
  inert,
  iconClassName,
}: {
  icon: ReactNode;
  /** O nome acessível do botão ("Abrir calendário"). */
  label: string;
  inert: boolean;
  /** O respiro do ícone sem botão, que muda de campo para campo. */
  iconClassName: string;
}) {
  if (inert) {
    return <IconSlot className={cn("text-muted-foreground", iconClassName)}>{icon}</IconSlot>;
  }
  return (
    <PopoverTrigger
      render={
        <Button
          variant="text"
          color="neutral"
          size="icon"
          aria-label={label}
          // Cabe na moldura compacta (32px) a partir de `md`; 44px no celular.
          className="mx-0.5 self-center group-data-[variant=underlined]/field-box:justify-start md:size-8"
        />
      }
    >
      {icon}
    </PopoverTrigger>
  );
}

/**
 * A moldura do campo com painel, que serve de âncora ao popover. O texto se
 * julga (`onLeave`) quando o foco sai da moldura inteira, não quando passa do
 * input para o botão do painel ou o de limpar: o erro abriria espaço sob o
 * campo e deslocaria o botão entre o pressionar e o soltar do clique. Foco que
 * vai para o painel aberto também não julga; o painel julga ao fechar. Interno.
 */
export function FieldPickerAnchor({
  anchor,
  open,
  popupSlot,
  onLeave,
  children,
}: {
  anchor: RefObject<HTMLDivElement | null>;
  open: boolean;
  /** O `data-slot` do painel do campo. */
  popupSlot: string;
  onLeave: () => void;
  children: ReactNode;
}) {
  return (
    <div
      ref={anchor}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (event.currentTarget.contains(next)) return;
        if (open || next?.closest(`[data-slot=${popupSlot}]`)) return;
        onLeave();
      }}
    >
      {children}
    </div>
  );
}
