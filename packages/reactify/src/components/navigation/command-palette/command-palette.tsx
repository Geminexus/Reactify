import { useEffect, useRef } from "react";

import {
  actionIcon,
  visibleActions,
  type ActionConfig,
} from "../../actions/action-menu/action-menu";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../../primitives/command";
import { useKit } from "../../../lib/kit-provider";
import { IconSlot } from "../../../lib/icon-slot";

export interface CommandGroupConfig {
  label: string;
  items: ReadonlyArray<ActionConfig>;
}

export interface CommandPaletteProps {
  groups: ReadonlyArray<CommandGroupConfig>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder?: string;
  /** Liga o atalho Ctrl+K / ⌘K. */
  shortcut?: boolean;
}

function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/**
 * Paleta de comandos: busca e executa ações de qualquer ponto. Abre e fecha
 * com Ctrl+K / ⌘K (desligue com `shortcut={false}`); o atalho é ignorado se o
 * foco está num campo de texto, a menos que a paleta já esteja aberta.
 * Escolher uma ação a executa e fecha a paleta.
 */
export function CommandPalette({
  groups,
  open,
  onOpenChange,
  placeholder,
  shortcut = true,
}: CommandPaletteProps) {
  const { messages } = useKit();
  useEffect(() => {
    if (!shortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented) return;
      if (!open && isEditable(event.target)) return;
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange, shortcut]);

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={messages.commandPaletteTitle}
      description={messages.commandPaletteDescription}
    >
      <Command>
        <CommandInput placeholder={placeholder ?? messages.commandPalettePlaceholder} />
        <CommandList>
          <CommandEmpty>{messages.commandPaletteEmpty}</CommandEmpty>
          {groups.map((group) => {
            const items = visibleActions(group.items);
            if (items.length === 0) return null;
            return (
              <CommandGroup key={group.label} heading={group.label}>
                {items.map((action) => (
                  <CommandPaletteItem
                    key={action.id}
                    action={action}
                    onDone={() => onOpenChange(false)}
                  />
                ))}
              </CommandGroup>
            );
          })}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

/**
 * Um comando. Com `href`, o conteúdo é o link do `KitProvider` (navegação de
 * verdade, pelo router): Enter ou clique no item seguem o link. O link fica
 * fora do Tab e do ponteiro, porque quem recebe a escolha é o item da lista;
 * o clique sintético não sobe ao item, para não escolher de novo.
 */
function CommandPaletteItem({ action, onDone }: { action: ActionConfig; onDone: () => void }) {
  const { linkRenderer: renderLink } = useKit();
  const linkHost = useRef<HTMLSpanElement>(null);
  const icon = actionIcon(action);
  const content = (
    <>
      {icon && <IconSlot>{icon}</IconSlot>}
      {action.label}
    </>
  );
  const href = action.disabled ? undefined : action.href;

  return (
    <CommandItem
      value={action.id}
      keywords={[action.label]}
      disabled={Boolean(action.disabled)}
      onSelect={() => {
        if (href !== undefined) linkHost.current?.querySelector("a")?.click();
        action.onSelect?.();
        onDone();
      }}
      className="min-h-11 text-ui sm:min-h-9"
    >
      {href === undefined ? (
        content
      ) : (
        <span ref={linkHost} className="contents" onClick={(event) => event.stopPropagation()}>
          {renderLink(href, content, {
            className: "pointer-events-none flex min-w-0 flex-1 items-center gap-2",
            tabIndex: -1,
          })}
        </span>
      )}
    </CommandItem>
  );
}
