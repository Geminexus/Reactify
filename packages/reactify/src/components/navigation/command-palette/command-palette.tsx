import {
  useMemo,
  useRef,
  type ComponentProps,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Command as CommandPrimitive } from "cmdk";

import { Button } from "../../actions/button/button";
import {
  actionIcon,
  actionItemState,
  actionName,
  actionText,
  disabledReason,
  type ActionConfig,
  type ActionItemPropsFn,
} from "../../actions/action-menu/action-config";
import { ListItem, type ListItemProps } from "../../data/list/list-item";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
} from "../../../primitives/command";
import { opensDialog } from "../../actions/action-menu/run-action";
import { useActionRun } from "../../actions/action-menu/action-pending";
import { ActionDialogContext } from "../../actions/action-menu/action-dialog";
import { useActionDialog } from "../../actions/action-menu/use-action-dialog";
import { KitIcon } from "../../../lib/kit-icon";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../primitives/dialog";
import { Kbd, KbdGroup } from "../../../primitives/kbd";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  renderSlot,
  type ClassNames,
  type Slots,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { withOpenOnClick, type TriggerElement } from "../../../lib/trigger";
import { useControllableState } from "../../../lib/use-controllable-state";
import {
  arrangeCommands,
  ariaKeyShortcuts,
  filterCommands,
  useToggleShortcut,
  warnIfNeverOpens,
} from "./command-palette-commands";

/**
 * Um comando: a ação de sempre (`ActionConfig`) e, opcionais, o atalho que o
 * app já liga a ela, sinônimos para a busca e uma segunda linha. A paleta só
 * mostra o atalho; quem o escuta é o app.
 *
 * Com `href` (da `ActionConfig`), escolher o comando segue o link pelo
 * `linkRenderer` na mesma aba. Abrir em nova aba (Ctrl/⌘+clique, botão do
 * meio) não é suportado: o clique chega ao item da lista, não ao link.
 */
export type CommandItemConfig = ActionConfig & {
  /** Teclas do atalho, na ordem em que se apertam (`["Ctrl", "Shift", "N"]`). */
  shortcut?: ReadonlyArray<string>;
  /**
   * Sinônimos para a busca, nunca mostrados: com `["remover", "apagar"]`,
   * "remover" acha "Excluir pedido".
   */
  keywords?: ReadonlyArray<string>;
  /**
   * Segunda linha do comando, sob o rótulo. Em texto, também entra na busca.
   * No comando desabilitado com motivo, a segunda linha é o motivo.
   */
  description?: ReactNode;
};

export interface CommandGroupConfig {
  /** Chave estável do grupo. */
  id: string;
  /**
   * Título do grupo: texto ou nó (ícone, contagem). O grupo não entra na
   * busca, então o nó não pede `textValue`.
   */
  label: ReactNode;
  items: ReadonlyArray<CommandItemConfig>;
}

/** O que o `slots.item` recebe: o comando e se ele está desabilitado (ou em andamento). */
export interface CommandPaletteItemSlot {
  item: CommandItemConfig;
  disabled: boolean;
}

/**
 * As partes da paleta que aceitam conteúdo (`slots`), com o que cada uma recebe.
 */
export interface CommandPaletteSlotMap {
  /** O "nenhuma ação encontrada": o nó (dica, ação) ou a função com `renderDefault`. */
  empty: undefined;
  /** Rodapé sob a lista (atalhos, dica); sem padrão. */
  footer: undefined;
  /**
   * O conteúdo de cada comando (o `ListItem` do kit, com ícone, rótulo,
   * segunda linha e atalho), dentro da opção do kit.
   */
  item: CommandPaletteItemSlot;
}

export interface CommandPaletteSlotProps {
  /** O conteúdo de cada comando: `density` e `classNames` do `ListItem`. */
  listItem: Pick<ListItemProps, "density" | "classNames">;
}

interface CommandPaletteOwnProps {
  /** Grupos de comandos. O `id` de cada comando é único na paleta inteira. */
  groups: ReadonlyArray<CommandGroupConfig>;
  /**
   * Ids dos comandos usados por último, do mais recente ao mais antigo. Vão
   * para o grupo "Recentes", no topo, e saem do grupo de origem para não
   * aparecerem duas vezes. Id que não existe (ou de comando oculto) é ignorado.
   */
  recent?: ReadonlyArray<string>;
  /** Paleta aberta (controlado). Sem ela, a paleta guarda o próprio estado. */
  open?: boolean;
  /** Começa aberta (não controlado). Padrão `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (atalho, ativador, Esc, escolha de um comando). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Elemento que abre a paleta (um `Button`): o `onClick` dele roda antes e,
   * com `preventDefault`, a paleta não abre; o foco volta a ele ao fechar.
   */
  trigger?: TriggerElement;
  /** Texto da busca (controlado). */
  search?: string;
  /** Texto inicial da busca (não controlado). Padrão `""`. */
  defaultSearch?: string;
  /**
   * A cada tecla na busca. Com `filter={false}`, é aqui que o app busca no
   * servidor e devolve os `groups` já filtrados. Com a busca não controlada,
   * fechar a paleta limpa o texto e chama `onSearchChange("")`.
   */
  onSearchChange?: (search: string) => void;
  /**
   * Busca em andamento (no servidor): a lista dá lugar a um esqueleto que
   * anuncia "Carregando", e o "nenhuma ação encontrada" espera.
   */
  loading?: boolean;
  /**
   * Como a busca filtra. `true` (padrão): no rótulo, nas `keywords` e na
   * `description` em texto, sem caixa nem acento, a busca inteira casa como
   * trecho de um deles ou, com várias palavras, cada palavra casa pelo começo
   * de uma palavra de qualquer um deles ("excl ped" acha "Excluir pedido").
   * `false`: os grupos aparecem como vieram (o servidor já
   * filtrou). Uma função decide por comando. Com a busca vazia, tudo aparece.
   */
  filter?: boolean | ((item: CommandItemConfig, search: string) => boolean);
  /**
   * Fecha a paleta depois de executar um comando. Padrão `true`; `false`
   * deixa a pessoa executar vários em seguida.
   */
  closeOnSelect?: boolean;
  /** Texto do campo de busca vazio. Padrão: o `commandPalettePlaceholder` das mensagens. */
  placeholder?: string;
  /** Liga o atalho Ctrl+K / ⌘K. */
  shortcut?: boolean;
  /** Classes extras no popup da paleta (o quadro do diálogo). */
  className?: string;
  /**
   * Classes por parte (`commandPaletteParts`): `input` (o campo de busca),
   * `close` (o botão Fechar), `list` (a rolagem dos comandos), `group` (cada
   * grupo, com o título), `groupHeading` (o texto do título do grupo), `item` (cada comando), `empty` (o "nenhuma ação
   * encontrada") e `shortcut` (cada tecla do atalho). O popup muda de posição
   * e de altura do item a partir de `md` (768px) e de largura a partir de `sm`
   * (640px): para vencer, use a mesma variante (`md:top-8`).
   */
  classNames?: ClassNames<CommandPalettePart>;
  /**
   * Props do elemento de cada comando (a opção da lista): eventos, `data-*`,
   * `aria-*`, `className`. O kit vence no estado (`role`, `aria-*`, `data-*`
   * dos `States`); `className` soma; o clique do kit roda antes do seu. Com
   * `href`, vão para a opção, não para o link escondido.
   *
   * @example
   * itemProps={(command) => ({ "data-testid": `comando-${command.id}` })}
   */
  itemProps?: ActionItemPropsFn;
  /**
   * Props das subpeças do kit (`CommandPaletteSlotProps`): `listItem`. Aceita
   * padrão pelo `KitDefaults` (chave `CommandPalette`); a instância vence.
   *
   * @example
   * <CommandPalette groups={groups} slotProps={{ listItem: { density: "default" } }} />
   */
  slotProps?: SlotProps<CommandPaletteSlotProps>;
  /**
   * Conteúdo de partes: `empty` (o texto do "nenhuma ação encontrada"),
   * `footer` (rodapé sob a lista, como uma linha de atalhos) e `item` (o
   * conteúdo de cada comando: um selo ao lado, outro desenho inteiro). O
   * `empty` e o `item` aceitam função com `renderDefault`. No `item`, o kit
   * mantém a opção em volta: o papel, a seleção pelas setas, o
   * `aria-keyshortcuts`, a escolha e o link do `href`; o nome acessível
   * sai do conteúdo do slot (ou do `textValue`, com rótulo em nó).
   *
   * @example
   * slots={{ footer: <p className="p-2 text-meta">Enter executa</p> }}
   * slots={{ item: ({ item }, renderDefault) => item.id === "export" ? <>{renderDefault()}<Badge>novo</Badge></> : renderDefault() }}
   */
  slots?: Slots<CommandPaletteSlotMap>;
}

/**
 * As props da CommandPalette. Props nativas de `div` e a `ref` vão ao quadro
 * do diálogo (o popup, onde o `className` já entra).
 */
export interface CommandPaletteProps
  extends
    Omit<ComponentPropsWithRef<"div">, keyof CommandPaletteOwnProps | "children">,
    CommandPaletteOwnProps {}

/** As partes da CommandPalette que aceitam classe em `classNames`. */
export const commandPaletteParts = [
  "input",
  "close",
  "list",
  "group",
  "groupHeading",
  "item",
  "empty",
  "shortcut",
] as const;
export type CommandPalettePart = (typeof commandPaletteParts)[number];

/** Os atributos `data-*` estáveis da CommandPalette (`StateAttribute`), no comando. */
export const commandPaletteStates = [
  {
    part: "item",
    attr: "data-variant",
    values: ["default", "destructive"],
    when: "`destructive`: o comando apaga ou interrompe (`destructive`); `default`: os demais.",
  },
  { part: "item", attr: "data-selected", when: "Comando ativo (a seta ou o ponteiro o marcou)." },
  { part: "item", attr: "data-disabled", when: "Comando desabilitado ou em andamento." },
] as const satisfies readonly StateAttribute<CommandPalettePart>[];

/**
 * Paleta de comandos: busca e executa ações de qualquer ponto. Abre e fecha
 * com Ctrl+K / ⌘K (desligue com `shortcut={false}`), também com o foco num
 * campo de texto: é o atalho de costume. Quem já tratou a tecla antes (um
 * editor que usa Ctrl+K para link, com `preventDefault`) tem prioridade.
 *
 * Guarda o próprio estado (aberta e busca): o atalho e o `trigger` bastam,
 * sem `useState` no app. O par `open`/`onOpenChange` e o par
 * `search`/`onSearchChange` controlam quando o app precisa; a busca não
 * controlada limpa ao fechar.
 *
 * A busca filtra pelo rótulo, pelas `keywords` e pela `description` em
 * texto, sem caixa nem acento; com `filter={false}`, `onSearchChange` e
 * `loading`, a busca é do servidor. Enter executa o comando ativo e fecha
 * (`closeOnSelect={false}` mantém aberta). O botão Fechar, Esc ou clique fora
 * fecham, e o foco volta para onde estava. No celular a caixa fica no alto da
 * tela, longe do teclado virtual. Só Ctrl+K / ⌘K puro conta: com Shift ou Alt
 * junto, a tecla é de outro dono.
 *
 * `closeOnSelect`, `className` e `classNames` aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `CommandPalette`); as classes
 * somam às da instância.
 *
 * @example
 * <CommandPalette groups={groups} />
 */
export function CommandPalette(allProps: CommandPaletteProps) {
  const {
    groups,
    recent = [],
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    trigger,
    search: givenSearch,
    defaultSearch,
    onSearchChange,
    loading = false,
    filter = true,
    closeOnSelect = true,
    placeholder,
    shortcut = true,
    className,
    classNames,
    itemProps,
    slotProps,
    slots,
    ...rootProps
  } = useKitDefaults("CommandPalette", allProps);
  const { messages, icons, locale } = useKit();
  warnIfNeverOpens(givenOpen === undefined && defaultOpen === undefined && !trigger && !shortcut);
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "CommandPalette.open",
  });
  const [search, setSearch] = useControllableState({
    value: givenSearch,
    defaultValue: defaultSearch ?? "",
    onChange: onSearchChange,
    name: "CommandPalette.search",
  });
  const searchControlled = givenSearch !== undefined;
  useToggleShortcut(shortcut, () => setOpen((current) => !current));

  const { shownRecent, shownGroups } = arrangeCommands(groups, recent, (items) =>
    filterCommands(items, filter, search, locale),
  );
  const done = () => closeOnSelect && setOpen(false);
  // O diálogo de um comando (`dialog`) fica aqui, fora da caixa da paleta (que
  // fecha antes): lê as props atuais do comando, na árvore do app.
  // A lista estável deixa o host do diálogo estável: digitar na busca não
  // troca o contexto que cada comando lê.
  const commands = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const [openDialog, dialogElement] = useActionDialog(commands);

  return (
    <>
      {trigger && withOpenOnClick(trigger, () => setOpen(true), open)}
      {dialogElement}
      <Dialog
        open={open}
        onOpenChange={setOpen}
        // Limpa depois da saída: a lista não pisca inteira enquanto fecha.
        onOpenChangeComplete={(isOpen) => {
          if (!isOpen && !searchControlled) setSearch("");
        }}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{messages.commandPaletteTitle}</DialogTitle>
          <DialogDescription>{messages.commandPaletteDescription}</DialogDescription>
        </DialogHeader>
        <DialogContent
          // As props nativas são de `div`; o popup do Base UI aceita o mesmo conjunto.
          {...(rootProps as Omit<ComponentProps<typeof DialogContent>, "children">)}
          data-slot="command-palette"
          showCloseButton={false}
          className={cn(
            "top-4 translate-y-0 overflow-hidden rounded-xl! p-0 sm:max-w-xl md:top-1/3",
            className,
          )}
        >
          <Command
            data-slot="command-palette-frame"
            className="p-0"
            shouldFilter={false}
            vimBindings={false}
          >
            {/* O Fechar fica sempre à vista: no toque e no leitor de tela não há
              Esc garantido, e o fundo não recebe foco. */}
            <div className="flex items-start">
              <div className="min-w-0 flex-1">
                {/* O `command-input-wrapper` é do primitivo e fica fora do prefixo: é só o recuo do campo. */}
                <CommandInput
                  value={search}
                  onValueChange={setSearch}
                  placeholder={placeholder ?? messages.commandPalettePlaceholder}
                  data-slot="command-palette-input"
                  className={classNames?.input}
                />
              </div>
              <DialogClose
                // A parte `close` da paleta (o primitivo marcaria `dialog-close`).
                data-slot="command-palette-close"
                render={
                  <Button
                    variant="text"
                    color="neutral"
                    size="icon"
                    aria-label={messages.close}
                    className={cn("mt-2 me-2 sm:size-11 md:size-9", classNames?.close)}
                  />
                }
              >
                {icons.close}
              </DialogClose>
            </div>
            {/* Carregando, a lista fica vazia e ocupada (`aria-busy`), e o
              esqueleto anuncia "Carregando" logo abaixo do campo. */}
            {loading && (
              // A forma `list` lê a variável da lista: aqui, o respiro da opção.
              <Skeleton
                preset="list"
                rows={4}
                className="px-4 py-2 [--density-list-row-padding-y:var(--density-option-padding-y)]"
              />
            )}
            <CommandList
              data-slot="command-palette-list"
              label={messages.commandPaletteSuggestions}
              aria-busy={loading || undefined}
              // Vazia enquanto carrega: sem o recuo, o fundo da caixa fica no do esqueleto.
              className={cn(
                "[--density-row-padding-y:var(--density-option-padding-y)]",
                loading && "p-0",
                classNames?.list,
              )}
            >
              {!loading && (
                <>
                  <CommandEmpty data-slot="command-palette-empty" className={classNames?.empty}>
                    {renderSlot(slots?.empty, undefined, () => messages.commandPaletteEmpty)}
                  </CommandEmpty>
                  <ActionDialogContext.Provider value={openDialog}>
                    <CommandPaletteGroups
                      recent={shownRecent}
                      groups={shownGroups}
                      onDone={done}
                      classNames={classNames}
                      itemProps={itemProps}
                      listItemProps={slotProps?.listItem}
                      itemSlot={slots?.item}
                    />
                  </ActionDialogContext.Provider>
                </>
              )}
            </CommandList>
            {renderSlot(slots?.footer, undefined, () => null)}
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface GroupsProps extends ItemShared {
  recent: ReadonlyArray<CommandItemConfig>;
  groups: ReadonlyArray<CommandGroupConfig>;
}

/** Os grupos que aparecem: "Recentes" no topo e os demais, cada um com os seus comandos. */
function CommandPaletteGroups({ recent, groups, ...shared }: GroupsProps) {
  const { messages } = useKit();
  const { classNames } = shared;
  const group = (key: string, heading: ReactNode, items: ReadonlyArray<CommandItemConfig>) => (
    <CommandGroup
      key={key}
      heading={
        <span
          data-slot="command-palette-group-heading"
          className={cn("block px-2 py-1.5 text-label", classNames?.groupHeading)}
        >
          {heading}
        </span>
      }
      data-slot="command-palette-group"
      // O recuo e o papel do título saem do `[cmdk-group-heading]` do primitivo
      // e vão ao `span` da parte `groupHeading`: o `classNames` dela os troca. O
      // `normal-case` tira a caixa alta fixa do primitivo; a caixa vem do token
      // do `text-label`, lido no próprio `span` (o papel posto num descendente
      // não leva a caixa).
      className={cn(
        "**:[[cmdk-group-heading]]:p-0 **:[[cmdk-group-heading]]:normal-case",
        classNames?.group,
      )}
    >
      {items.map((item) => (
        <CommandPaletteItem key={item.id} item={item} {...shared} />
      ))}
    </CommandGroup>
  );
  return (
    <>
      {recent.length > 0 && group("recent", messages.commandPaletteRecent, recent)}
      {groups.map((g) => (g.items.length === 0 ? null : group(g.id, g.label, g.items)))}
    </>
  );
}

// O estado do comando é do kit: o `itemProps` não o troca.
const commandOwnedKeys = [
  "id",
  "aria-selected",
  "aria-busy",
  "aria-keyshortcuts",
  "data-selected",
  "data-value",
] as const;

/** O que todo comando recebe da paleta. */
interface ItemShared {
  onDone: () => void;
  classNames?: ClassNames<CommandPalettePart>;
  itemProps?: ActionItemPropsFn;
  listItemProps?: CommandPaletteSlotProps["listItem"];
  itemSlot?: Slots<CommandPaletteSlotMap>["item"];
}

/**
 * Um comando. O item do cmdk é a opção (papel, foco ativo, escolha); o
 * conteúdo é o `ListItem`. O atalho aparece em teclas à direita e vai ao
 * leitor de tela pelo `aria-keyshortcuts` da opção.
 *
 * Com `href`, a opção guarda o link do `KitProvider` (navegação de verdade,
 * pelo router): Enter ou clique no item seguem o link. O link fica escondido
 * (`hidden`), fora do Tab e da árvore de acessibilidade, porque quem recebe a
 * escolha é o item da lista e controle dentro de opção é aninhamento
 * inválido; o clique sintético não sobe ao item, para não escolher de novo.
 */
function CommandPaletteItem({
  item,
  onDone,
  classNames,
  itemProps,
  listItemProps,
  itemSlot,
}: ItemShared & { item: CommandItemConfig }) {
  const { linkRenderer: renderLink, icons } = useKit();
  const linkHost = useRef<HTMLSpanElement>(null);
  // O `onSelect` do link segue o link escondido antes do efeito do app; assíncrono,
  // deixa o comando em andamento sozinho, como na barra e no menu.
  const { loading, run } = useActionRun({
    ...item,
    onSelect: () => {
      if (item.href !== undefined) linkHost.current?.querySelector("a")?.click();
      return item.onSelect?.();
    },
  });
  const keys = item.shortcut ?? [];
  // Em andamento (`loading`), o comando fica desabilitado como na barra e no menu.
  const disabled = Boolean(item.disabled) || loading;
  const href = disabled ? undefined : item.href;
  // Rótulo em nó sem `textValue`: avisa em dev (a busca e o nome precisam do texto).
  actionText(item, "CommandPalette");
  const name = actionName(item);
  // O destrutivo leva o tom de erro no ícone e no título (o par AA do menu).
  const listItem = mergeSlotProps<ListItemProps>(
    {
      classNames: item.destructive
        ? { media: "text-destructive", title: "text-destructive" }
        : undefined,
    },
    listItemProps,
  );
  const content = renderSlot(itemSlot, { item, disabled }, () => (
    <ListItem
      {...listItem}
      // Em andamento, o indicador do kit (parado com movimento reduzido) no lugar do ícone.
      icon={
        loading ? (
          <KitIcon name="loading" className="animate-spin motion-reduce:animate-none" />
        ) : (
          actionIcon(item, icons)
        )
      }
      title={item.label}
      description={disabledReason(item) ?? item.description}
      disabled={disabled}
      meta={
        keys.length > 0 ? (
          // No toque (ponteiro grosso) não há teclado para o atalho: o atalho some.
          <KbdGroup aria-hidden className="pointer-coarse:hidden">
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
  ));

  // O cmdk escreve o `onClick` e o `onPointerMove` do item depois do spread:
  // os do app não passam por ele. O clique do app roda depois do `onSelect`
  // do kit, com o evento guardado na captura; o movimento do ponteiro roda na
  // captura, antes do cmdk.
  const {
    onClick: appClick,
    onPointerMove: appMove,
    ...appRest
  } = itemProps?.(item, actionItemState(item)) ?? {};
  const clickEvent = useRef<MouseEvent<HTMLElement> | null>(null);
  return (
    <CommandPrimitive.Item
      {...mergeItemProps(
        {
          "aria-label": name,
          "data-variant": item.destructive ? "destructive" : "default",
          onClickCapture: (event: MouseEvent<HTMLElement>) => {
            clickEvent.current = event;
          },
          onPointerMoveCapture: appMove,
        },
        appRest,
        commandOwnedKeys,
      )}
      data-slot="command-palette-item"
      value={item.id}
      disabled={disabled}
      aria-keyshortcuts={keys.length > 0 ? ariaKeyShortcuts(keys) : undefined}
      onSelect={() => {
        // Com confirmação ou diálogo, a paleta fecha antes, como o menu: a
        // caixa fica sozinha na tela. Sem eles, roda primeiro (o link escondido
        // ainda está montado) e fecha depois.
        const opens = opensDialog(item);
        if (opens) onDone();
        void run();
        if (!opens) onDone();
        const event = clickEvent.current;
        clickEvent.current = null;
        if (event) appClick?.(event);
      }}
      aria-busy={loading || undefined}
      // Encostado no quadro da paleta com 8px de recuo: o raio é o do quadro
      // menos o recuo (Raio Aninhado). Altura do item da densidade (44px no toque).
      className={cn(
        "flex min-h-(--density-item-height) cursor-default items-center rounded-[calc(var(--radius-xl)---spacing(2))] px-2 outline-hidden select-none data-[disabled=true]:pointer-events-none data-[selected=true]:bg-accent",
        appRest.className,
        classNames?.item,
      )}
    >
      {content}
      {href !== undefined && (
        <span ref={linkHost} hidden onClick={(event) => event.stopPropagation()}>
          {renderLink(href, item.label, { tabIndex: -1 })}
        </span>
      )}
    </CommandPrimitive.Item>
  );
}
