"use client";

// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/combobox.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Remontados aqui (degrau
// 3 da escada, `remounted` no registro): o `ComboboxTrigger` (ícone
// `dropdown` do kit), o `ComboboxClear` (ícone `clear`, rótulo de
// `messages` e alvo de 44px no celular), o `ComboboxInput` (usa os dois
// acima, com o rótulo `openOptions`), o `ComboboxContent` (`PortalScope` em
// volta do posicionador, movimento `motion-pop`, raio `rounded-lg`), o
// `ComboboxItem` (ícone `check`) e o `ComboboxChip` (forma de pílula e ícone
// `close`). O `ComboboxChips` só troca classes na raiz (`withClasses`). O
// `make primitives:check` avisa quando o shadcn mexe neste arquivo: confira
// a remontagem.
import { Combobox as ComboboxPrimitive } from "@base-ui/react";

import { cn } from "../lib/utils";
import { useKit } from "../lib/kit-provider";
import { KitIcon } from "../lib/kit-icon";
import { PortalScope } from "../lib/responsive-scope";
import { WithCollisionPadding } from "../lib/with-collision-padding";
import { withClasses } from "../lib/with-classes";
import {
  Combobox as ShadcnCombobox,
  ComboboxChips as ShadcnComboboxChips,
  ComboboxList as ShadcnComboboxList,
} from "../vendor/shadcn/combobox";
import { Button } from "./button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";

/**
 * Primitivo: combobox do Base UI (campo de busca com lista de opções), com
 * `ComboboxInput`, `ComboboxContent`, `ComboboxList`, `ComboboxItem` e os
 * chips da escolha múltipla. Num formulário, prefira o campo `autocomplete`
 * do FormBuilder (`components/form/fields/autocomplete-field`), que busca no
 * backend e mostra erro; use o primitivo para uma busca fora de formulário.
 */
export const Combobox = ShadcnCombobox;

function ComboboxTrigger({ className, children, ...props }: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <KitIcon
        name="dropdown"
        className="pointer-events-none text-muted-foreground [&_svg]:size-4!"
      />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  const { messages, icons } = useKit();
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      aria-label={messages.clearInput}
      // Alvo de 44px no celular; na mesa, o botão compacto do campo.
      className={cn("max-md:size-11", className)}
      {...props}
    >
      {icons.clear}
    </ComboboxPrimitive.Clear>
  );
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean;
  showClear?: boolean;
}) {
  const { messages } = useKit();
  return (
    <InputGroup className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input render={<InputGroupInput disabled={disabled} />} {...props} />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            aria-label={messages.openOptions}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent max-md:size-11"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  collisionPadding,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor" | "collisionPadding"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <PortalScope>
        <WithCollisionPadding value={collisionPadding}>
          {(padding) => (
            <ComboboxPrimitive.Positioner
              collisionPadding={padding}
              side={side}
              sideOffset={sideOffset}
              align={align}
              alignOffset={alignOffset}
              anchor={anchor}
              className="isolate z-50"
            >
              <ComboboxPrimitive.Popup
                data-slot="combobox-content"
                data-chips={!!anchor}
                className={cn(
                  "motion-pop group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 data-[chips=true]:min-w-(--anchor-width) *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none",
                  className,
                )}
                {...props}
              />
            </ComboboxPrimitive.Positioner>
          )}
        </WithCollisionPadding>
      </PortalScope>
    </ComboboxPrimitive.Portal>
  );
}

/**
 * A lista de opções. Dê nome a ela com `aria-labelledby` (o id do rótulo) ou
 * `aria-label`: o Base UI não liga o rótulo à lista, e a isenção que vem do
 * `aria-controls` do input some ao fechar, enquanto a saída ainda anima.
 */
export const ComboboxList = ShadcnComboboxList;

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
  const { icons } = useKit();
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        {icons.check}
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

export const ComboboxChips = withClasses(
  ShadcnComboboxChips,
  "rounded-sm focus-within:focus-outline-flush",
);

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean;
}) {
  const { icons } = useKit();
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 rounded-full bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0",
        className,
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-1 rounded-full opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
        >
          {icons.close}
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

export { ComboboxChip, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxTrigger };

export {
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxSeparator,
  ComboboxValue,
  useComboboxAnchor,
} from "../vendor/shadcn/combobox";
