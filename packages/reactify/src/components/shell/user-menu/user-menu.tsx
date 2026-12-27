import { Fragment, type ComponentProps, type ReactNode, type Ref } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import {
  visibleActions,
  type ActionConfig,
  type ActionItemPropsFn,
} from "../../actions/action-menu/action-config";
import { ActionDialogContext } from "../../actions/action-menu/action-dialog";
import {
  ActionMenuItems,
  type ActionMenuItemsPart,
} from "../../actions/action-menu/action-menu-items";
import { useActionDialog } from "../../actions/action-menu/use-action-dialog";
import { Avatar, type AvatarProps } from "../../content/avatar/avatar";
import { Person, type PersonProps } from "../../content/person/person";
import type { KitColor } from "../../../foundations/vocabulary";
import {
  hasContent,
  mergeSlotProps,
  renderSlot,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";

/**
 * As partes do `UserMenu`, para `classNames`: `popup` (a caixa do menu
 * aberto), `header` (a pessoa no topo do menu), `content` (o `children`),
 * `sectionLabel` (o título de uma seção) e as dos itens (`item`, `icon`,
 * `reason`, `separator`). A raiz, o gatilho, é o `className`.
 */
export const userMenuParts = [
  "popup",
  "header",
  "content",
  "sectionLabel",
  "item",
  "icon",
  "reason",
  "separator",
] as const;
export type UserMenuPart = (typeof userMenuParts)[number];

/** O gatilho do `UserMenu`: só o avatar, ou a pessoa inteira (avatar, nome e e-mail). */
export type UserMenuTrigger = "avatar" | "person";

/** Os atributos `data-*` estáveis do `UserMenu`, para o CSS e os testes de quem usa. */
export const userMenuStates = [
  {
    part: "root",
    attr: "data-trigger",
    values: ["avatar", "person"],
    when: "A forma do gatilho em vigor (`trigger`; `avatar` também com `collapsed`).",
  },
  { part: "root", attr: "data-popup-open", when: "O menu está aberto (vem do Base UI)." },
  {
    part: "item",
    attr: "data-variant",
    values: ["default", "destructive"],
    when: "`destructive`: a ação apaga ou interrompe (sair da conta); `default`: as demais.",
  },
  {
    part: "item",
    attr: "data-disabled",
    when: "A ação não roda: `disabled` (com ou sem motivo) ou `loading`.",
  },
] as const satisfies readonly StateAttribute<UserMenuPart>[];

/** Um grupo de ações do `UserMenu`, com título opcional (as organizações, a ajuda). */
export interface UserMenuSection {
  /** Chave estável da seção. */
  id: string;
  /** Título do grupo ("Organizações"); sem ele, o grupo só se separa por um fio. */
  label?: ReactNode;
  /** As ações do grupo, na forma de toda ação do kit. */
  actions: ReadonlyArray<ActionConfig>;
}

/** As subpeças do kit que o `UserMenu` desenha, para o `slotProps`. */
export interface UserMenuSlotProps {
  /**
   * A caixa do menu aberto: lado (`side`) e alinhamento (`align`) em relação
   * ao gatilho. Padrão: embaixo, alinhada ao fim; com `trigger="person"`,
   * em cima, alinhada ao início (o rodapé da barra lateral).
   */
  popup: Pick<ComponentProps<typeof DropdownMenuContent>, "side" | "align">;
  /** O `Avatar` do gatilho e do cabeçalho: `variant`, `rounded`, `ring`, `fallback`, classes. */
  avatar: Omit<AvatarProps, "name" | "src" | "size" | "color" | "href" | "alt">;
  /** A `Person` do cabeçalho do menu: `size`, `meta`, `badge`, classes. */
  header: Partial<Omit<PersonProps, "name" | "src" | "color" | "href" | "loading">>;
}

/** O que o slot `header` recebe. */
export interface UserMenuHeaderVars {
  name: string;
  /** A linha de apoio em vigor (`description`, senão o `email`). */
  description: ReactNode;
}

export interface UserMenuProps
  extends
    Omit<ComponentProps<"button">, "children" | "color" | "name" | "onClick">,
    KitCommonProps {
  /** Nome da pessoa: as iniciais do avatar, o cabeçalho do menu e o nome acessível do gatilho. */
  name: string;
  /** E-mail da conta: a linha de apoio do cabeçalho e do gatilho `person`. */
  email?: string;
  /** A linha de apoio no lugar do e-mail (o cargo, a organização atual). */
  description?: ReactNode;
  /** URL da foto. Sem ela, as iniciais do `name`. */
  src?: string;
  /** Tom do fundo das iniciais. Padrão: `"neutral"`. */
  color?: KitColor;
  /**
   * As ações da conta, na forma de toda ação do kit (`ActionConfig`): `href`
   * vira link, `confirm` pergunta, `dialog` abre o diálogo, `onSelect`
   * assíncrono fica em andamento. As `destructive` (sair da conta) vão para
   * o fim, separadas.
   */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * Grupos de ações antes das `actions`, cada um com título opcional: as
   * organizações para trocar, os atalhos de ajuda.
   *
   * @example
   * sections={[{ id: "orgs", label: "Organizações", actions: orgs.map(toAction) }]}
   */
  sections?: ReadonlyArray<UserMenuSection>;
  /**
   * Conteúdo próprio entre o cabeçalho e as ações: o plano da conta, o uso
   * do mês. Não é item de menu: as setas pulam por ele, então ação que a
   * pessoa precisa alcançar vai em `actions` ou `sections`.
   */
  children?: ReactNode;
  /**
   * A forma do gatilho. `avatar` (padrão): só o avatar, para o canto da
   * `AppBar`. `person`: avatar, nome e linha de apoio na largura do
   * contêiner, para o rodapé da barra lateral.
   *
   * @default "avatar"
   */
  trigger?: UserMenuTrigger;
  /**
   * Com `trigger="person"`, recolhe o gatilho para só o avatar: o rail
   * recolhido da `Drawer` (`footer={({ collapsed }) => <UserMenu collapsed={collapsed} … />}`).
   */
  collapsed?: boolean;
  /**
   * Lado do avatar do gatilho: `sm` 32px ou `md` 40px. O alvo de toque fica
   * em 44px nos dois.
   *
   * @default "md"
   */
  size?: "sm" | "md";
  /**
   * Nome acessível do gatilho. No avatar, o padrão é o `accountOf` das
   * mensagens ("Conta de Renata Souza"). No `trigger="person"`, o nome à
   * vista já nomeia o botão, e o `label` passa por cima dele: inclua o nome
   * da pessoa no texto.
   */
  label?: string;
  /** Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (o gatilho, um item escolhido, Esc, clique fora). */
  onOpenChange?: (open: boolean) => void;
  /** Props do elemento de cada item (`ActionItemPropsFn`), como no `ActionMenu`. */
  itemProps?: ActionItemPropsFn;
  /** Classes do gatilho. */
  className?: string;
  /** Classes por parte (`userMenuParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<UserMenuPart>;
  /**
   * Conteúdo das partes. `header` em função recebe `{ name, description }` e
   * o padrão (`renderDefault`); `null` tira o cabeçalho.
   */
  slots?: Slots<{ header: UserMenuHeaderVars }>;
  /** Props das subpeças (`UserMenuSlotProps`): `popup`, `avatar` e `header`. */
  slotProps?: SlotProps<UserMenuSlotProps>;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * O menu da conta: o avatar (ou a pessoa inteira) abre um menu com o
 * cabeçalho da pessoa e as ações da conta. As ações são as de todo o kit
 * (`ActionConfig`): link, confirmação, diálogo e andamento automático valem
 * aqui como no `ActionMenu`. Vai nas `actions` da `AppBar` ou no `footer` da
 * `Drawer`.
 *
 * `trigger`, `size`, `color`, `className`, `classNames`, `slots` e
 * `slotProps` aceitam padrão pelo `KitDefaults` (chave `UserMenu`).
 *
 * @example
 * <UserMenu name="Renata Souza" email="renata@lojaaurora.com.br" actions={actions} />
 */
export function UserMenu(allProps: UserMenuProps) {
  const {
    name,
    email,
    description: givenDescription,
    src,
    color,
    actions,
    sections,
    children,
    trigger = "avatar",
    collapsed = false,
    size = "md",
    label,
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    itemProps,
    className,
    classNames,
    slots,
    slotProps,
    ref,
    ...rest
  } = useKitDefaults("UserMenu", allProps);
  const { messages } = useKit();
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "UserMenu.open",
  });
  const shownSections = (sections ?? []).filter(
    (section) => visibleActions(section.actions).length > 0,
  );
  // Um host só para os diálogos de todas as ações do menu: fica ao lado do
  // gatilho, que segue montado quando o menu fecha.
  const allActions = [...shownSections.flatMap((section) => section.actions), ...actions];
  const [dialogScope, dialogElement] = useActionDialog(allActions);
  if (process.env.NODE_ENV !== "production") {
    const ids = allActions.map((action) => action.id);
    if (new Set(ids).size !== ids.length) {
      warnOnce(
        "UserMenu: duas ações com o mesmo `id` (entre `sections` e `actions`). O `id` é único no menu: o andamento e o diálogo de uma ação são achados por ele.",
      );
    }
  }

  const description = givenDescription ?? email;
  const form: UserMenuTrigger = trigger === "person" && !collapsed ? "person" : "avatar";
  const itemParts: ClassNames<ActionMenuItemsPart> = {
    item: classNames?.item,
    icon: classNames?.icon,
    reason: classNames?.reason,
    separator: classNames?.separator,
  };
  const separator = (
    <DropdownMenuSeparator data-slot="user-menu-separator" className={classNames?.separator} />
  );
  const hasActions = visibleActions(actions).length > 0;
  const header = renderSlot(slots?.header, { name, description }, () => (
    <Person
      {...mergeSlotProps<UserMenuSlotProps["header"]>({ size: "md" }, slotProps?.header)}
      name={name}
      description={description}
      src={src}
      color={color}
      slotProps={{ avatar: slotProps?.avatar }}
    />
  ));
  const hasHeader = hasContent(header);

  return (
    <>
      <ActionDialogContext.Provider value={dialogScope}>
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                {...rest}
                ref={ref}
                data-slot="user-menu"
                data-trigger={form}
                // O nome visível da pessoa nomeia o gatilho `person`; o `label`,
                // se dado, passa por cima. No avatar, o nome vem do conteúdo.
                aria-label={trigger === "person" ? label : undefined}
                className={cn(
                  "group/user-menu inline-flex shrink-0 items-center text-start outline-none focus-visible:focus-outline",
                  "transition-colors duration-(--duration-fast) ease-enter",
                  form === "avatar"
                    ? // O avatar de 32 ou 40px num alvo de toque de 44px.
                      "size-11 justify-center rounded-full hover:bg-muted data-popup-open:bg-muted"
                    : "min-h-(--density-item-height) w-full min-w-0 gap-2 rounded-lg p-2 hover:bg-muted data-popup-open:bg-muted",
                  className,
                )}
              />
            }
          >
            {trigger === "avatar" ? (
              <>
                {/* O nome vem do conteúdo (um texto só para o leitor de
                    tela), não de `aria-label`: as iniciais à vista ficam
                    fora da leitura sem divergir do nome do botão. */}
                <span className="sr-only">{label ?? messages.accountOf(name)}</span>
                <Avatar
                  {...slotProps?.avatar}
                  name={name}
                  src={src}
                  color={color}
                  size={size}
                  alt=""
                />
              </>
            ) : (
              <>
                {/* Dentro de um botão só cabe conteúdo de frase, e o texto
                    cortado não pode virar parada de Tab: aqui a pessoa é
                    desenhada com `span`, sem a `Person`. */}
                <Avatar
                  {...slotProps?.avatar}
                  name={name}
                  src={src}
                  color={color}
                  size={size}
                  alt=""
                />
                {/* Recolhido, o texto fica só para o leitor de tela e a seta
                    some: a estrutura é a mesma nas duas formas, e a troca
                    (o rail que abre e fecha) não remonta nada. */}
                <span className={form === "person" ? "flex min-w-0 flex-1 flex-col" : "sr-only"}>
                  <span className="truncate text-ui font-medium text-foreground">{name}</span>
                  {hasContent(description) && (
                    <span className="truncate text-meta text-muted-foreground">{description}</span>
                  )}
                </span>
                <KitIcon
                  name="dropdown"
                  className={cn(
                    "shrink-0 text-muted-foreground group-data-popup-open/user-menu:text-foreground",
                    form === "avatar" && "hidden",
                  )}
                />
              </>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            {...mergeSlotProps<UserMenuSlotProps["popup"]>(
              trigger === "person"
                ? { side: "top", align: "start" }
                : { side: "bottom", align: "end" },
              slotProps?.popup,
            )}
            data-slot="user-menu-popup"
            className={cn("w-auto max-w-80 min-w-60", classNames?.popup)}
          >
            {hasHeader && (
              <div data-slot="user-menu-header" className={cn("px-2 py-2", classNames?.header)}>
                {header}
              </div>
            )}
            {hasContent(children) && (
              <div
                data-slot="user-menu-content"
                className={cn("px-2 pb-2 text-ui", classNames?.content)}
              >
                {children}
              </div>
            )}
            {(hasHeader || hasContent(children)) &&
              (shownSections.length > 0 || hasActions) &&
              separator}
            {shownSections.map((section, index) => (
              <Fragment key={section.id}>
                <DropdownMenuGroup data-slot="user-menu-section">
                  {hasContent(section.label) && (
                    <DropdownMenuLabel
                      data-slot="user-menu-section-label"
                      className={cn("text-meta text-muted-foreground", classNames?.sectionLabel)}
                    >
                      {section.label}
                    </DropdownMenuLabel>
                  )}
                  <ActionMenuItems
                    slot="user-menu"
                    actions={section.actions}
                    classNames={itemParts}
                    itemProps={itemProps}
                  />
                </DropdownMenuGroup>
                {(index < shownSections.length - 1 || hasActions) && separator}
              </Fragment>
            ))}
            <ActionMenuItems
              slot="user-menu"
              actions={actions}
              classNames={itemParts}
              itemProps={itemProps}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </ActionDialogContext.Provider>
      {dialogElement}
    </>
  );
}
