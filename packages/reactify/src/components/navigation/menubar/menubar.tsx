import { useId, useMemo, type ComponentPropsWithRef, type ReactNode } from "react";

import type { Responsive } from "../../../lib/breakpoints";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { cn } from "../../../lib/utils";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import {
  Menubar as MenubarRoot,
  MenubarContent,
  MenubarMenu,
  MenubarTrigger,
} from "../../../primitives/menubar";
import type { ActionConfig, ActionDialog } from "../../actions/action-menu/action-config";
import { ActionDialogContext } from "../../actions/action-menu/action-dialog";
import { ActionMenuItem } from "../../actions/action-menu/action-menu-items";
import { useActionDialog } from "../../actions/action-menu/use-action-dialog";
import { Button } from "../../actions/button/button";
import { Kbd } from "../../content/kbd/kbd";

/**
 * As partes da `Menubar` que aceitam classe em `classNames`: `trigger` (o
 * botão de cada menu), `popup` (a caixa do menu aberto), `item` (cada item),
 * `icon` (a casa do ícone do item), `reason` (o motivo do item desabilitado),
 * `shortcut` (o atalho no fim da linha) e `separator` (o fio entre grupos). A
 * raiz, a barra, é o `className`.
 */
export const menubarParts = [
  "trigger",
  "popup",
  "item",
  "icon",
  "reason",
  "shortcut",
  "separator",
] as const;
export type MenubarPart = (typeof menubarParts)[number];

/** Os atributos `data-*` estáveis da `Menubar`. O `data-popup-open` do botão vem do Base UI. */
export const menubarStates = [
  {
    part: "root",
    attr: "data-collapsed",
    when: "A barra está recolhida num botão só (`collapsed`).",
  },
  {
    part: "item",
    attr: "data-variant",
    values: ["default", "destructive"],
    when: "`destructive`: a ação apaga ou interrompe; `default`: as demais.",
  },
  { part: "item", attr: "data-disabled", when: "O item não roda: `disabled` ou em andamento." },
] as const satisfies readonly StateAttribute<MenubarPart | "root">[];

/** As props da `Menubar` que aceitam valor por breakpoint. */
export const menubarResponsiveProps = ["collapsed"] as const;

/** Um fio entre dois grupos de itens. */
export interface MenubarSeparatorConfig {
  type: "separator";
  /** Chave estável na lista. */
  id: string;
}

/** Um item que liga e desliga ("Mostrar barra lateral"): o menu segue aberto ao marcar. */
export interface MenubarCheckboxConfig {
  type: "checkbox";
  /** Chave estável na lista. */
  id: string;
  /** O que o item liga, em texto. */
  label: ReactNode;
  /** Marcado (controlado). */
  checked?: boolean | undefined;
  /** Começa marcado (não controlado). Padrão: `false`. */
  defaultChecked?: boolean | undefined;
  /** Chamado ao marcar e desmarcar. */
  onCheckedChange?: ((checked: boolean) => void) | undefined;
  /** O atalho à vista, no formato do `useShortcut` (`"mod+b"`). Só mostra: quem liga a tecla é o app. */
  shortcut?: string | undefined;
  /** `false` tira o item. */
  show?: boolean | undefined;
  /** Bloqueia o item. */
  disabled?: boolean | undefined;
}

/** Um item que abre outro menu ao lado ("Exportar ▸ PDF, CSV"). */
export interface MenubarSubmenuConfig {
  type: "submenu";
  /** Chave estável na lista. */
  id: string;
  /** O nome do submenu. */
  label: ReactNode;
  /** Ícone antes do nome. */
  icon?: ReactNode | undefined;
  /** Os itens do submenu, na mesma forma dos do menu. */
  actions: ReadonlyArray<MenubarAction>;
  /** `false` tira o item. */
  show?: boolean | undefined;
  /** Bloqueia o submenu. */
  disabled?: boolean | undefined;
}

/**
 * Um item de menu da barra: uma ação (`ActionConfig`, com o `shortcut` a mais),
 * um fio (`type: "separator"`), um item de ligar e desligar (`type:
 * "checkbox"`) ou um submenu (`type: "submenu"`).
 */
export type MenubarAction =
  | (ActionConfig & {
      type?: undefined;
      /**
       * O atalho à vista no fim da linha, no formato do `useShortcut`
       * (`"mod+s"`, `"shift+mod+z"`): vira ⌘ no macOS e Ctrl no resto. Só
       * mostra; quem liga a tecla é o app, com o `useShortcut`.
       */
      shortcut?: string | undefined;
    })
  | MenubarSeparatorConfig
  | MenubarCheckboxConfig
  | MenubarSubmenuConfig;

/** Um menu da barra: o nome no botão e os itens. */
export interface MenubarMenuConfig {
  /** Chave estável do menu. */
  id: string;
  /** O nome no botão ("Arquivo", "Editar"). */
  label: ReactNode;
  /**
   * Os itens, na ordem dada: ações (`ActionConfig`, com `shortcut`), fios,
   * itens de ligar e desligar e submenus. Aqui a destrutiva fica onde foi
   * posta (a barra de menus tem ordem própria), só com o tom de erro.
   */
  actions: ReadonlyArray<MenubarAction>;
  /** Bloqueia o menu inteiro. */
  disabled?: boolean | undefined;
}

export interface MenubarProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /** Os menus, na ordem da barra: `id`, `label` e `actions`. */
  menus: ReadonlyArray<MenubarMenuConfig>;
  /** O nome da barra para o leitor de tela. Padrão: o texto `menubar` das mensagens. */
  label?: string | undefined;
  /**
   * Recolhe a barra num botão só, com os menus como submenus. Padrão:
   * `{ mobile: true }` (no celular, um botão "Menu"; acima, a barra). Aceita
   * valor por breakpoint, e segue o contêiner dentro de um painel.
   */
  collapsed?: Responsive<boolean> | undefined;
  /** O rótulo do botão da barra recolhida. Padrão: o texto `menubarMenu` das mensagens ("Menu"). */
  collapsedLabel?: string | undefined;
  /** Bloqueia a barra inteira. */
  disabled?: boolean | undefined;
  /** Classes da raiz (a barra, ou o botão quando recolhida); vencem as do kit no merge. */
  className?: string | undefined;
  /** Classes por parte (`menubarParts`). */
  classNames?: ClassNames<MenubarPart> | undefined;
}

type Shared = { classNames: ClassNames<MenubarPart> | undefined };

const visible = (entry: { show?: boolean | undefined }) => entry.show !== false;

/**
 * Os itens à vista, sem fio sobrando: o que abriria o menu, o que o fecharia e
 * o repetido (um grupo inteiro saiu com `show: false`) não são desenhados.
 */
function visibleEntries(entries: ReadonlyArray<MenubarAction>): MenubarAction[] {
  const shown = entries.filter((entry) => entry.type === "separator" || visible(entry));
  return shown.filter((entry, index) => {
    if (entry.type !== "separator") return true;
    const before = shown[index - 1];
    return before !== undefined && before.type !== "separator" && index < shown.length - 1;
  });
}

/** As ações com diálogo de todos os menus (e submenus): o host da barra as conhece. */
function dialogActions(
  entries: ReadonlyArray<MenubarAction>,
): Array<{ id: string; dialog?: ActionDialog }> {
  return entries.flatMap((entry) => {
    if (entry.type === "submenu") return dialogActions(entry.actions);
    if (entry.type === undefined) return [entry];
    return [];
  });
}

function Shortcut({ keys, classNames }: Shared & { keys: string | undefined }) {
  if (keys === undefined) return null;
  return (
    <Kbd keys={keys} size="sm" className={cn("text-muted-foreground", classNames?.shortcut)} />
  );
}

const itemTextClass = "min-h-(--density-item-height) py-2 text-ui";

// O nome do item é só o rótulo: o atalho ao lado fica fora dele.
function CheckboxEntry({ entry, classNames }: Shared & { entry: MenubarCheckboxConfig }) {
  const labelId = useId();
  return (
    <DropdownMenuCheckboxItem
      data-slot="menubar-item"
      checked={entry.checked}
      defaultChecked={entry.defaultChecked}
      onCheckedChange={entry.onCheckedChange}
      disabled={entry.disabled}
      aria-labelledby={labelId}
      className={cn(itemTextClass, classNames?.item)}
    >
      <span id={labelId} className="min-w-0">
        {entry.label}
      </span>
      {entry.shortcut !== undefined && (
        <span className="ms-auto flex shrink-0 items-center ps-6">
          <Shortcut keys={entry.shortcut} classNames={classNames} />
        </span>
      )}
    </DropdownMenuCheckboxItem>
  );
}

function Entries({ entries, classNames }: Shared & { entries: ReadonlyArray<MenubarAction> }) {
  return visibleEntries(entries).map((entry) => {
    if (entry.type === "separator") {
      return (
        <DropdownMenuSeparator
          key={entry.id}
          data-slot="menubar-separator"
          className={classNames?.separator}
        />
      );
    }
    if (entry.type === "checkbox") {
      return <CheckboxEntry key={entry.id} entry={entry} classNames={classNames} />;
    }
    if (entry.type === "submenu") {
      if (visibleEntries(entry.actions).length === 0) return null;
      return (
        <DropdownMenuSub key={entry.id}>
          <DropdownMenuSubTrigger
            data-slot="menubar-item"
            disabled={entry.disabled}
            className={cn(itemTextClass, classNames?.item)}
          >
            {entry.icon !== undefined && entry.icon !== null && (
              <IconSlot className={classNames?.icon}>{entry.icon}</IconSlot>
            )}
            {entry.label}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            data-slot="menubar-popup"
            className={cn("max-w-80 min-w-44", classNames?.popup)}
          >
            <Entries entries={entry.actions} classNames={classNames} />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      );
    }
    const { shortcut, type: _type, ...action } = entry;
    return (
      <ActionMenuItem
        key={entry.id}
        slot="menubar"
        action={action as ActionConfig}
        classNames={classNames}
        end={
          shortcut === undefined ? undefined : <Shortcut keys={shortcut} classNames={classNames} />
        }
      />
    );
  });
}

/**
 * A barra de menus de um app ("Arquivo", "Editar", "Exibir"), descrita por
 * dados. É uma parada de Tab: as setas para os lados andam entre os menus, a
 * seta para baixo (ou Enter) abre, e, com um menu aberto, o ponteiro que
 * passa por outro botão troca de menu. Os itens são `ActionConfig` (confirmam
 * com `confirm`, ficam em andamento com `onSelect` assíncrono, viram link com
 * `href`), mais o atalho à vista (`shortcut`), fios, itens de ligar e
 * desligar e submenus.
 *
 * No celular (`collapsed`, padrão `{ mobile: true }`), a barra vira um botão
 * "Menu" e cada menu, um submenu dele: nada é cortado nem rola de lado.
 *
 * Para as ações de um registro, use o `ActionMenu`; para a navegação do app,
 * a `Drawer` e a `AppBar`.
 *
 * @example
 * <Menubar menus={[{ id: "file", label: "Arquivo", actions: [{ id: "new", label: "Novo pedido", onSelect: create }] }]} />
 */
export function Menubar(allProps: MenubarProps) {
  const {
    menus,
    label,
    collapsed: collapsedProp,
    collapsedLabel,
    disabled = false,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Menubar", allProps, { collapsed: { mobile: true } });
  const { messages } = useKit();
  // A barra é peça de mesa: no servidor vale a forma aberta, e o celular troca
  // na hidratação.
  const collapsed =
    useResponsiveValue(collapsedProp ?? false, {
      fallback: false,
      server: "lg",
      label: "Menubar.collapsed",
    }) ?? false;
  const allEntries = useMemo(
    () => (menus ?? []).flatMap((menu) => dialogActions(menu.actions)),
    [menus],
  );
  const [dialogScope, dialogElement] = useActionDialog(allEntries);
  if (!Array.isArray(menus)) {
    warnOnce(
      "Menubar: `menus` é obrigatório. Passe a lista de menus (`menus={[{ id, label, actions }]}`).",
    );
    return null;
  }
  const shown = menus.filter((menu) => visibleEntries(menu.actions).length > 0);
  if (shown.length === 0) return dialogElement;
  const name = label ?? messages.menubar;
  const popupClass = cn("w-auto max-w-80 min-w-52", classNames?.popup);

  const bar = collapsed ? (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="menubar-collapsed-trigger"
        render={
          <Button
            {...(rest as object)}
            variant="text"
            color="neutral"
            disabled={disabled}
            prependIcon={<KitIcon name="menu" />}
            data-collapsed=""
            className={className}
          >
            {collapsedLabel ?? messages.menubarMenu}
          </Button>
        }
      />
      <DropdownMenuContent data-slot="menubar-popup" className={popupClass}>
        {shown.map((menu) => (
          <DropdownMenuSub key={menu.id}>
            <DropdownMenuSubTrigger
              data-slot="menubar-trigger"
              disabled={Boolean(menu.disabled)}
              className={cn(itemTextClass, classNames?.trigger)}
            >
              {menu.label}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent data-slot="menubar-popup" className={popupClass}>
              <Entries entries={menu.actions} classNames={classNames} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <MenubarRoot {...rest} aria-label={name} disabled={disabled} className={className}>
      {shown.map((menu) => {
        return (
          <MenubarMenu key={menu.id}>
            <MenubarTrigger
              disabled={Boolean(menu.disabled)}
              // 44px no celular (alvo de toque), 36px a partir de 640px.
              className={cn("h-11 sm:h-9", classNames?.trigger)}
            >
              {menu.label}
            </MenubarTrigger>
            <MenubarContent data-slot="menubar-popup" className={popupClass}>
              <Entries entries={menu.actions} classNames={classNames} />
            </MenubarContent>
          </MenubarMenu>
        );
      })}
    </MenubarRoot>
  );

  // O diálogo de uma ação fica aqui, ao lado da barra, que segue montada
  // quando o menu fecha.
  return (
    <>
      <ActionDialogContext.Provider value={dialogScope}>{bar}</ActionDialogContext.Provider>
      {dialogElement}
    </>
  );
}
