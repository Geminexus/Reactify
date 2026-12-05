import { useEffect, useRef } from "react";
import { Command as CommandPrimitive, defaultFilter } from "cmdk";

import { Button } from "../../actions/button/button";
import {
  actionIcon,
  disabledReason,
  visibleActions,
  type ActionConfig,
} from "../../actions/action-menu/action-menu";
import { ListItem } from "../../data/list/list-item";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
} from "../../../primitives/command";
import { DialogClose } from "../../../primitives/dialog";
import { Kbd, KbdGroup } from "../../../primitives/kbd";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";

/**
 * Um comando: a ação de sempre (`ActionConfig`) e, opcional, o atalho que o
 * app já liga a ela. A paleta só mostra o atalho; quem o escuta é o app.
 */
export type CommandItemConfig = ActionConfig & {
  /** Teclas do atalho, na ordem em que se apertam (`["Ctrl", "Shift", "N"]`). */
  shortcut?: ReadonlyArray<string>;
};

export interface CommandGroupConfig {
  /** Chave estável do grupo. */
  id: string;
  label: string;
  items: ReadonlyArray<CommandItemConfig>;
}

export interface CommandPaletteProps {
  /** Grupos de comandos. O `id` de cada comando é único na paleta inteira. */
  groups: ReadonlyArray<CommandGroupConfig>;
  /**
   * Ids dos comandos usados por último, do mais recente ao mais antigo. Vão
   * para o grupo "Recentes", no topo, e saem do grupo de origem para não
   * aparecerem duas vezes. Id que não existe (ou de comando oculto) é ignorado.
   */
  recent?: ReadonlyArray<string>;
  /** Paleta aberta (controlado). */
  open: boolean;
  /** Pedido de abrir ou fechar (atalho, Esc, escolha de um comando). */
  onOpenChange: (open: boolean) => void;
  /** Texto do campo de busca vazio. Padrão: o `commandPalettePlaceholder` das mensagens. */
  placeholder?: string;
  /** Liga o atalho Ctrl+K / ⌘K. */
  shortcut?: boolean;
  /** Classes extras no popup da paleta (o quadro do diálogo). */
  className?: string;
  /**
   * Classes por parte (`commandPaletteParts`): `input` (o campo de busca),
   * `close` (o botão Fechar), `list` (a rolagem dos comandos), `group` (cada
   * grupo, com o título), `item` (cada comando), `empty` (o "nenhuma ação
   * encontrada") e `shortcut` (cada tecla do atalho). O popup muda de posição
   * e de altura do item a partir de `md` (768px) e de largura a partir de `sm`
   * (640px): para vencer, use a mesma variante (`md:top-8`).
   */
  classNames?: ClassNames<CommandPalettePart>;
}

/** As partes da CommandPalette que aceitam classe em `classNames`. */
export const commandPaletteParts = [
  "input",
  "close",
  "list",
  "group",
  "item",
  "empty",
  "shortcut",
] as const;
export type CommandPalettePart = (typeof commandPaletteParts)[number];

/**
 * Paleta de comandos: busca e executa ações de qualquer ponto. Abre e fecha
 * com Ctrl+K / ⌘K (desligue com `shortcut={false}`), também com o foco num
 * campo de texto: é o atalho de costume. Quem já tratou a tecla antes (um
 * editor que usa Ctrl+K para link, com `preventDefault`) tem prioridade.
 *
 * A busca filtra pelo rótulo; Enter executa o comando ativo e fecha. O botão
 * Fechar, Esc ou clique fora fecham, e o foco volta para onde estava. No
 * celular a caixa fica no alto da tela, longe do teclado virtual. Só
 * Ctrl+K / ⌘K puro conta: com Shift ou Alt junto, a tecla é de outro dono.
 *
 * `className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `CommandPalette`) e somam às da instância.
 */
export function CommandPalette(allProps: CommandPaletteProps) {
  const {
    groups,
    recent = [],
    open,
    onOpenChange,
    placeholder,
    shortcut = true,
    className,
    classNames,
  } = useKitDefaults("CommandPalette", allProps);
  const { messages, icons } = useKit();
  useEffect(() => {
    if (!shortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented) return;
      // Só Ctrl+K / ⌘K puro: com Shift ou Alt é outro atalho, de outro dono.
      if (event.shiftKey || event.altKey) return;
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange, shortcut]);

  const visibleGroups = groups.map((group) => ({ ...group, items: visibleActions(group.items) }));
  const byId = new Map(
    visibleGroups.flatMap((group) => group.items.map((item) => [item.id, item])),
  );
  const recentItems = [...new Set(recent)].flatMap((id) => byId.get(id) ?? []);
  const recentIds = new Set(recentItems.map((item) => item.id));
  const close = () => onOpenChange(false);

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={messages.commandPaletteTitle}
      description={messages.commandPaletteDescription}
      className={cn("top-4 sm:max-w-xl md:top-1/3", className)}
    >
      <Command className="p-0" filter={matchLabel}>
        {/* O Fechar fica sempre à vista: no toque e no leitor de tela não há
            Esc garantido, e o fundo não recebe foco. */}
        <div className="flex items-start">
          <div className="min-w-0 flex-1">
            <CommandInput
              placeholder={placeholder ?? messages.commandPalettePlaceholder}
              className={classNames?.input}
            />
          </div>
          <DialogClose
            render={
              <Button
                variant="text"
                color="neutral"
                size="icon"
                aria-label={messages.close}
                className={cn("mt-2 mr-2 sm:size-11 md:size-9", classNames?.close)}
              />
            }
          >
            {icons.close}
          </DialogClose>
        </div>
        <CommandList className={classNames?.list}>
          <CommandEmpty className={classNames?.empty}>{messages.commandPaletteEmpty}</CommandEmpty>
          {recentItems.length > 0 && (
            <CommandGroup heading={messages.commandPaletteRecent} className={classNames?.group}>
              {recentItems.map((item) => (
                <CommandPaletteItem
                  key={item.id}
                  item={item}
                  onDone={close}
                  classNames={classNames}
                />
              ))}
            </CommandGroup>
          )}
          {visibleGroups.map((group) => {
            const items = group.items.filter((item) => !recentIds.has(item.id));
            if (items.length === 0) return null;
            return (
              <CommandGroup key={group.id} heading={group.label} className={classNames?.group}>
                {items.map((item) => (
                  <CommandPaletteItem
                    key={item.id}
                    item={item}
                    onDone={close}
                    classNames={classNames}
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
 * Filtro da busca: pontua só o rótulo (que vai nos `keywords` do item). O
 * `value` é o id, interno e em inglês, e não deve casar com o que se digita.
 */
function matchLabel(_value: string, search: string, keywords?: string[]) {
  return defaultFilter((keywords ?? []).join(" "), search);
}

/** Nomes de tecla do `aria-keyshortcuts`; as demais teclas seguem como vieram. */
const ariaKeyNames: Record<string, string> = {
  ctrl: "Control",
  control: "Control",
  "⌃": "Control",
  "⌘": "Meta",
  cmd: "Meta",
  command: "Meta",
  meta: "Meta",
  shift: "Shift",
  "⇧": "Shift",
  alt: "Alt",
  option: "Alt",
  "⌥": "Alt",
};

/** Teclas como o leitor de tela espera (`Control+Shift+N`); o texto à vista não muda. */
function ariaKeyShortcuts(keys: ReadonlyArray<string>) {
  return keys.map((key) => ariaKeyNames[key.toLowerCase()] ?? key).join("+");
}

/**
 * Um comando. O item do cmdk é a opção (papel, foco ativo, escolha); o
 * conteúdo é o `ListItem`. O atalho aparece em teclas à direita e vai ao
 * leitor de tela pelo `aria-keyshortcuts` da opção.
 *
 * Com `href`, o conteúdo é o link do `KitProvider` (navegação de verdade,
 * pelo router): Enter ou clique no item seguem o link. O link fica fora do
 * Tab e do ponteiro, porque quem recebe a escolha é o item da lista; o clique
 * sintético não sobe ao item, para não escolher de novo.
 */
function CommandPaletteItem({
  item,
  onDone,
  classNames,
}: {
  item: CommandItemConfig;
  onDone: () => void;
  classNames?: ClassNames<CommandPalettePart>;
}) {
  const { linkRenderer: renderLink, icons } = useKit();
  const linkHost = useRef<HTMLSpanElement>(null);
  const keys = item.shortcut ?? [];
  const content = (
    <ListItem
      density="compact"
      icon={actionIcon(item, icons)}
      title={item.label}
      description={disabledReason(item)}
      disabled={Boolean(item.disabled)}
      details={
        keys.length > 0 ? (
          <KbdGroup aria-hidden>
            {keys.map((key, index) => (
              // A mesma tecla pode repetir (G G): a posição entra na chave.
              <Kbd key={`${index}-${key}`} className={cn("text-meta", classNames?.shortcut)}>
                {key}
              </Kbd>
            ))}
          </KbdGroup>
        ) : undefined
      }
    />
  );
  const href = item.disabled ? undefined : item.href;

  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      value={item.id}
      keywords={[item.label]}
      disabled={Boolean(item.disabled)}
      aria-keyshortcuts={keys.length > 0 ? ariaKeyShortcuts(keys) : undefined}
      onSelect={() => {
        if (href !== undefined) linkHost.current?.querySelector("a")?.click();
        item.onSelect?.();
        onDone();
      }}
      // Encostado no quadro da paleta com 8px de recuo: o raio é o do quadro
      // menos o recuo (Raio Aninhado). 44px de toque no celular.
      className={cn(
        "flex min-h-11 cursor-default items-center rounded-[calc(var(--radius-xl)---spacing(2))] px-2 outline-hidden select-none data-[disabled=true]:pointer-events-none data-[selected=true]:bg-accent md:min-h-9",
        classNames?.item,
      )}
    >
      {href === undefined ? (
        content
      ) : (
        <span ref={linkHost} className="contents" onClick={(event) => event.stopPropagation()}>
          {renderLink(href, content, {
            className: "pointer-events-none flex min-w-0 flex-1",
            tabIndex: -1,
          })}
        </span>
      )}
    </CommandPrimitive.Item>
  );
}
