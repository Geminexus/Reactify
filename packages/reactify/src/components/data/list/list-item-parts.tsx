import {
  createContext,
  useContext,
  useEffect,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cva } from "class-variance-authority";

import {
  ActionMenu,
  visibleActions,
  type ActionConfig,
  type ActionMenuProps,
} from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import type { KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { mergeSlotProps, type ClassNames } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { textOf } from "../../../lib/item-text";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import type { ListAccent, ListDivider, ListLayout, ListPart } from "./list";
import type { ListRowReorder } from "./use-list-reorder";
import { withSwipeActions, type ListSwipeActions } from "./list-item-swipe";

/** Tamanho da mídia: 32, 40, 56 ou 72px; `auto` segue o conteúdo (coluna de código, sigla). */
export type ListMediaSize = "sm" | "md" | "lg" | "xl" | "auto";

/**
 * `plate`: placa neutra (borda e fundo), com a via do `accent`. `none`: só o
 * conteúdo, com o raio.
 */
export type ListMediaFrame = "plate" | "none";

/** Props do `li` de cada item da List: eventos, `data-*`, `aria-*`, `className`, `style`. */
export type ListItemDomProps = Omit<
  HTMLAttributes<HTMLLIElement>,
  "children" | "onClick" | "ref" | "value"
> & { [key: `data-${string}`]: string | undefined };

/**
 * O que a `List` entrega ao `ListItem` da linha, por contexto. Com ele, a raiz
 * do item é o `li` da linha; sem ele, é uma `div` sem papel (a opção do
 * Autocomplete, o comando da CommandPalette).
 */
export interface ListRowContextValue {
  layout: ListLayout;
  divider: ListDivider;
  /** Densidade da lista; a do próprio item vence. */
  density?: Responsive<KitDensity>;
  /** Posição mostrada na lista `ordered` (lida pelo `ListItemPosition`). */
  position?: number;
  /** Eventos e atributos do `li` deste item (preload, `data-*`). */
  itemProps?: ListItemDomProps;
  /** As `classNames` da List, que somam às partes do item. */
  classNames?: ClassNames<ListPart>;
  /** Abre o item que não tem `href` nem `onClick` próprios (o `onItemClick`). */
  onOpen?: () => void;
  /** Props do `ActionMenu` dos itens (`slotProps.actionMenu` da List); somam com as do `ListItemActions`. */
  actionMenu?: ListItemActionMenuProps;
  /** Marca que um `ListItem` consumiu a linha (a List confere, em dev, o `renderItem`). */
  claimed?: { current: boolean };
  /** Classes da linha ou do cartão (o `li`), pelo estado do item. */
  rowClassName?: (state: { selected: boolean; interactive: boolean }) => string;
  /** A linha reordenável (`reorderable` da List): os estados do mover e as ações da alça. */
  reorder?: ListRowReorder | undefined;
  /** As ações de deslizar do item (`swipeActions` da List), que entram também no menu dele. */
  swipe?: ListSwipeActions | undefined;
}

/** As props do `ActionMenu` do item que a List deixa trocar (`slotProps.actionMenu`). */
export type ListItemActionMenuProps = Pick<ActionMenuProps, "rounded" | "className" | "classNames">;

/** O contexto da linha: a `List` o provê em volta do `ListItem` de cada item. */
export const ListRowContext = createContext<ListRowContextValue | null>(null);

export interface ListItemContextValue {
  /** O `title` por props (forma por props). */
  title: ReactNode;
  /** O texto do título, que o `ListItemTitle` registra (nome do menu de ações). */
  titleText: string | undefined;
  setTitleText: (text: string | undefined) => void;
  textValue: string | undefined;
  /** A linha da List (`null` fora dela): as partes leem a posição e o `onOpen` daqui. */
  row: ListRowContextValue | null;
  href: string | undefined;
  onClick: (() => void) | undefined;
  disabled: boolean;
  /**
   * O que as partes registram para os avisos de dev, que o `ListItem` confere
   * depois de montar: o título (e se ele é um nó), a descrição, o menu de
   * `actions` e a posição.
   */
  seen: {
    title: boolean;
    titleIsNode: boolean;
    description: boolean;
    actionsConfig: boolean;
    position: boolean;
  };
  /** A classe da parte: `classNames` do item somada à da List. */
  partClass: (name: ListItemPartName) => string | undefined;
  /** Onde o `meta` fica: na linha do título (`inline`) ou em coluna própria (`column`). */
  metaLayout: ListItemMetaLayout;
}

/**
 * Onde o `meta` fica: `inline` na linha do título (a descrição vai de ponta a
 * ponta embaixo); `column` numa coluna própria que ocupa as linhas do título
 * e da descrição (a descrição para antes dela).
 */
export type ListItemMetaLayout = "inline" | "column";

export type ListItemPartName =
  | "handle"
  | "position"
  | "cover"
  | "media"
  | "title"
  | "description"
  | "reason"
  | "details"
  | "meta"
  | "status"
  | "actions"
  | "swipe";

/** O contexto do item: o `ListItem` o provê às suas partes. */
export const ListItemContext = createContext<ListItemContextValue | null>(null);

function useItem(part: string): ListItemContextValue | null {
  return useContext(ListItemContext) ?? warnOutside(part);
}

function warnOutside(part: string): null {
  warnOnce(`${part}: use dentro de um \`ListItem\`; fora dele a parte não sabe o estado do item.`);
  return null;
}

type ListItemPartProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> };

// Linhas da grade do item. Cada linha vazia tem altura 0; a última (`1fr`) fica
// com a sobra de uma mídia alta, e o título e a descrição ficam colados.
export const listItemGridClass =
  "relative grid w-full min-w-0 grid-cols-[auto_auto_minmax(0,1fr)_auto_auto_auto] grid-rows-[auto_auto_auto_auto_auto_auto_1fr] items-start";

// Texto da coluna do meio até a borda: descrição, motivo, detalhes e o extra.
const textSpan = "col-start-3 col-end-[-1]";
// Com `metaLayout="column"` e um `meta`, a descrição para antes da coluna
// dele (que ocupa as linhas do título e da descrição); sem ele, vai até a
// borda. As partes são filhas diretas da raiz do item (`data-slot="list-item"`).
const besideMeta = "[[data-slot=list-item]:has(>[data-slot=list-item-meta])>&]:col-end-4";
// A altura de uma linha do título; centra a ponta nela.
const endCell = "flex h-lh items-center text-ui";

/**
 * Posição da linha na List `ordered` (`formatNumber("integer")`). Sem filhos,
 * lê a posição do contexto; fora da lista numerada e sem filhos, não desenha.
 */
export function ListItemPosition({
  children,
  className,
  ref,
  ...rest
}: ListItemPartProps): ReactElement | null {
  const item = useItem("ListItemPosition");
  const row = item?.row;
  const seen = item?.seen;
  useEffect(() => {
    if (seen) seen.position = true;
  });
  const { formatNumber } = useFormat();
  const content =
    children ?? (row?.position !== undefined ? formatNumber("integer", row.position) : null);
  if (content === null || !item) return null;
  return (
    <span
      {...rest}
      ref={ref}
      data-slot="list-item-position"
      className={cn(
        endCell,
        "col-start-1 row-[1/-1] me-3 self-center text-meta text-muted-foreground tabular-nums",
        item.partClass("position"),
        className,
      )}
    >
      {content}
    </span>
  );
}

// A casa da mídia: tamanho, moldura e a via do `accent`.
const mediaVariants = cva("col-start-2 row-[1/-1] me-3 overflow-hidden rounded-md", {
  variants: {
    size: {
      sm: "size-8",
      md: "size-10",
      lg: "size-14",
      xl: "size-18",
      auto: "min-w-0",
    },
    frame: {
      plate: "flex items-center justify-center",
      none: "",
    },
  },
  compoundVariants: [
    // O ícone da placa é dimensionado; a arte da capa e da mídia sem placa não.
    { frame: "plate", size: "sm", className: "[&_svg]:size-4" },
    { frame: "plate", size: "md", className: "[&_svg]:size-5" },
    { frame: "plate", size: "lg", className: "[&_svg]:size-6" },
    { frame: "plate", size: "xl", className: "[&_svg]:size-8" },
    // Sem placa, a imagem direta preenche a casa.
    {
      frame: "none",
      size: ["sm", "md", "lg", "xl"],
      className: "[&>img]:size-full [&>img]:object-cover",
    },
  ],
});

/** Mídia antes do texto (avatar, miniatura, placa com ícone ou código), ocupando todas as linhas. */
export function ListItemMedia({
  size = "md",
  frame = "plate",
  accent,
  className,
  ref,
  ...rest
}: ListItemPartProps & {
  size?: ListMediaSize;
  frame?: ListMediaFrame;
  accent?: ListAccent;
}): ReactElement | null {
  const item = useItem("ListItemMedia");
  if (!item) return null;
  const faded = item.disabled && "opacity-50";
  return (
    <div
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      data-slot="list-item-media"
      className={cn(
        mediaVariants({ size, frame }),
        // A via do `accent` só tinge a placa; sem placa não há onde pintar.
        frame === "plate" && accentClass[accent ?? "none"],
        faded,
        item.partClass("media"),
        className,
      )}
    />
  );
}

// A capa no cartão da grade: no topo, numa linha implícita antes da primeira
// (`span 1 / 1`), de ponta a ponta pela `--list-card-bleed` (o respiro lateral
// do cartão), com o raio do cartão (`--list-card-radius`) menos o fio (Raio
// Aninhado). O cartão com capa zera o respiro de cima. O `-z-1`, dentro do
// cartão isolado, a pinta abaixo do contorno de foco do item e do link
// esticado do título, que a cobre.
const coverGridClass =
  "relative -z-1 col-[1/-1] row-[span_1/1] mx-[calc(var(--list-card-bleed)*-1)] mb-3 overflow-hidden rounded-t-[calc(var(--list-card-radius)-1px)] [&>img]:block [&>img]:w-full";

/** Tamanho da capa como miniatura nas linhas: 32, 40, 56 ou 72px. */
export type ListCoverSize = Exclude<ListMediaSize, "auto">;

/**
 * Capa do item. No cartão da grade (`layout="grid"`), fica no topo, de ponta
 * a ponta, com o raio do cartão; nas linhas (e fora da `List`), vira a
 * miniatura na casa da mídia, no tamanho de `size` (padrão `lg`, 56px). Em
 * geral uma `Image` com `aspect` e `alt=""` (o título já nomeia o item). O
 * link esticado do título a cobre: o clique nela abre o item. Desabilitado, a
 * capa esmaece como a mídia.
 *
 * @example
 * <ListItemCover><Image src={product.photo} alt="" aspect="square" /></ListItemCover>
 */
export function ListItemCover({
  size = "lg",
  className,
  ref,
  ...rest
}: ListItemPartProps & { size?: ListCoverSize }): ReactElement | null {
  const item = useItem("ListItemCover");
  if (!item) return null;
  const grid = item.row?.layout === "grid";
  return (
    <div
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      data-slot="list-item-cover"
      className={cn(
        grid
          ? coverGridClass
          : // Nas linhas, a miniatura na casa da mídia: o conteúdo a preenche.
            cn(mediaVariants({ size, frame: "none" }), "*:size-full"),
        item.disabled && "opacity-50",
        item.partClass("cover"),
        className,
      )}
    />
  );
}

const accentClass: Record<ListAccent | "none", string> = {
  none: "border border-border bg-muted text-foreground",
  progress: "bg-state-progress text-state-progress-foreground",
  warning: "bg-state-warning text-state-warning-foreground",
  success: "bg-state-success text-state-success-foreground",
  danger: "bg-state-danger text-state-danger-foreground",
};

// O `after` cobre o item: a área de clique é a linha toda, mas o único
// elemento focável é o link (ou o botão), e as ações (acima dele no z) seguem
// clicáveis.
// `block max-w-full`: o link e o botão ficam na largura do título, e um
// `TruncatedText` dentro deles corta em vez de crescer por cima da `meta`.
const stretched =
  "block max-w-full rounded-sm outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline";

// Só o título, sem descrição, motivo, detalhes nem extra: ele ocupa todas as
// linhas e fica no meio da altura do item (a da mídia), não colado no topo.
const aloneTitle =
  "[[data-slot=list-item]:not(:has(>[data-slot=list-item-description],>[data-slot=list-item-reason],>[data-slot=list-item-details],>[data-slot=list-item-extra]))>&]:row-span-full [[data-slot=list-item]:not(:has(>[data-slot=list-item-description],>[data-slot=list-item-reason],>[data-slot=list-item-details],>[data-slot=list-item-extra]))>&]:self-center";

/**
 * O título do item. Leva o link (`href`) ou o botão esticado (`onClick`) do
 * item: o item todo vira a área de clique, e o único elemento focável é o
 * título. Desabilitado, é só texto.
 */
export function ListItemTitle({
  children,
  className,
  ref,
  ...rest
}: ListItemPartProps): ReactElement | null {
  const item = useItem("ListItemTitle");
  const { linkRenderer: renderLink } = useKit();
  const row = item?.row;
  const seen = item?.seen;
  const setTitleText = item?.setTitleText;
  // Registra o título no item: o nome do menu de ações sai dele, e o `ListItem`
  // confere o aviso de `href` sem título e o de título em nó.
  const text = textOf(children, undefined, undefined);
  useEffect(() => {
    if (!seen || !setTitleText) return;
    seen.title = true;
    seen.titleIsNode = text === undefined && children !== undefined && children !== null;
    setTitleText(text);
  });
  if (!item) return null;
  const node = children;
  const onClick = item.onClick ?? row?.onOpen;
  const content = item.disabled ? (
    node
  ) : item.href !== undefined ? (
    renderLink(item.href, node, { className: stretched })
  ) : onClick ? (
    <button type="button" className={cn(stretched, "cursor-pointer text-left")} onClick={onClick}>
      {node}
    </button>
  ) : (
    node
  );
  return (
    <span
      {...rest}
      ref={ref}
      data-slot="list-item-title"
      className={cn(
        "col-start-3 row-start-1 min-w-0 text-ui text-foreground [overflow-wrap:anywhere]",
        row?.layout !== "grid" && aloneTitle,
        item.disabled && "opacity-50",
        item.partClass("title"),
        className,
      )}
    >
      {content}
    </span>
  );
}

/** Texto de apoio sob o título; quebra inteiro, sem corte. */
export function ListItemDescription({
  className,
  ref,
  ...rest
}: ListItemPartProps): ReactElement | null {
  const item = useItem("ListItemDescription");
  const seen = item?.seen;
  useEffect(() => {
    if (seen) seen.description = true;
  });
  if (!item) return null;
  return (
    <span
      {...rest}
      ref={ref}
      data-slot="list-item-description"
      className={cn(
        textSpan,
        item.metaLayout === "column" && besideMeta,
        "row-start-2 mt-0.5 min-w-0 text-meta [overflow-wrap:anywhere] text-pretty text-muted-foreground",
        item.partClass("description"),
        className,
      )}
    />
  );
}

/** Linha de dados secundários (cliente, data, valor), sob a descrição. */
export function ListItemDetails({
  className,
  ref,
  ...rest
}: ListItemPartProps): ReactElement | null {
  const item = useItem("ListItemDetails");
  if (!item) return null;
  return (
    <div
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      data-slot="list-item-details"
      className={cn(
        textSpan,
        "row-start-4 mt-0.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-meta text-muted-foreground",
        item.partClass("details"),
        className,
      )}
    />
  );
}

/**
 * Dado curto na ponta (data, contagem, indicador, código). No padrão
 * (`metaLayout="inline"` do `ListItem`), fica na linha do título e nunca
 * desce. Com `metaLayout="column"`, numa coluna própria que ocupa as linhas
 * do título e da descrição: o conteúdo corre em linha, alinhado à ponta; cada
 * filho de bloco (`div`) é uma linha, e a segunda (o pacote sob o código)
 * desce ao lado da descrição, sem invadi-la.
 *
 * @example
 * <ListItem metaLayout="column" textValue="Pedido A-12">
 *   <ListItemTitle>Pedido A-12</ListItemTitle>
 *   <ListItemDescription>Entrega na sexta</ListItemDescription>
 *   <ListItemMeta><div className="text-title">A-12</div><div>Pacote 3</div></ListItemMeta>
 * </ListItem>
 */
export function ListItemMeta({ className, ref, ...rest }: ListItemPartProps): ReactElement | null {
  const item = useItem("ListItemMeta");
  if (!item) return null;
  if (item.metaLayout === "column") {
    return (
      <div
        {...rest}
        ref={ref as Ref<HTMLDivElement>}
        data-slot="list-item-meta"
        className={cn(
          // Bloco: o texto com ícone segue numa linha, e o ícone fica no meio
          // dela (`align-middle`); os filhos de bloco empilham.
          "col-start-4 row-span-2 row-start-1 ms-3 min-h-lh shrink-0 text-end text-meta text-muted-foreground tabular-nums *:align-middle",
          item.partClass("meta"),
          className,
        )}
      />
    );
  }
  return (
    <span
      {...rest}
      ref={ref}
      data-slot="list-item-meta"
      className={cn(
        endCell,
        "col-start-4 row-start-1 ms-3 shrink-0 text-meta text-muted-foreground tabular-nums",
        item.partClass("meta"),
        className,
      )}
    />
  );
}

/**
 * Situação do item (em geral um `Chip`). De `sm` do contêiner para cima fica
 * na ponta, na linha do título; abaixo, passa para uma linha própria, da
 * coluna do texto até a borda. É um elemento só, posicionado por CSS.
 */
export function ListItemStatus({
  className,
  ref,
  ...rest
}: ListItemPartProps): ReactElement | null {
  const item = useItem("ListItemStatus");
  if (!item) return null;
  return (
    <div
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      data-slot="list-item-status"
      className={cn(
        endCell,
        "col-start-5 row-start-1 ms-3 shrink-0",
        "@max-kit-sm:col-start-3 @max-kit-sm:col-end-[-1] @max-kit-sm:row-start-6 @max-kit-sm:mt-1 @max-kit-sm:ms-0 @max-kit-sm:h-auto @max-kit-sm:justify-start",
        item.partClass("status"),
        className,
      )}
    />
  );
}

/**
 * Ações do item, na ponta. Com `actions`, desenha o `ActionMenu` do item,
 * nomeado por `messages.actionsOf(textValue)`; sem ele, são os `children`.
 * Desabilitado, ficam inertes e esmaecidas.
 */
export function ListItemActions({
  actions: givenActions,
  menuProps,
  children,
  className,
  ref,
  ...rest
}: ListItemPartProps & {
  actions?: ReadonlyArray<ActionConfig>;
  /** Props do `ActionMenu` das `actions` (raio, classes); vem do `slotProps.actionMenu` da List. */
  menuProps?: ListItemActionMenuProps;
}): ReactElement | null {
  const item = useItem("ListItemActions");
  const { messages, icons } = useKit();
  const seen = item?.seen;
  const configured = givenActions !== undefined;
  // As ações de deslizar da linha entram no menu: é onde elas moram sem o gesto.
  const actions = givenActions && withSwipeActions(givenActions, item?.row?.swipe);
  useEffect(() => {
    if (seen) seen.actionsConfig = configured;
  });
  if (!item) return null;
  let content: ReactNode = children;
  if (actions !== undefined) {
    if (visibleActions(actions).length === 0) return null;
    // O texto do título; `textValue` só quando o título não é texto.
    const name = item.titleText ?? item.textValue;
    const label = name === undefined ? messages.moreActions : messages.actionsOf(name);
    content = item.disabled ? (
      <Button variant="text" color="neutral" size="icon" disabled aria-label={label}>
        {icons.more}
      </Button>
    ) : (
      <ActionMenu
        {...mergeSlotProps<ListItemActionMenuProps>(item.row?.actionMenu, menuProps)}
        actions={actions}
        label={label}
      />
    );
  }
  return (
    <div
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      data-slot="list-item-actions"
      // Desabilitado: as ações ficam inertes (fora do Tab e do ponteiro) e
      // esmaecem uma vez só: o botão do kit já desabilitado não soma a própria
      // opacidade à da ponta. O `z` as deixa acima do link esticado.
      inert={item.disabled || undefined}
      className={cn(
        endCell,
        "relative z-10 col-start-6 row-start-1 ms-3 shrink-0 gap-1",
        item.disabled && "opacity-50 [&_[data-disabled]]:opacity-100!",
        item.partClass("actions"),
        className,
      )}
    >
      {content}
    </div>
  );
}

/** O motivo do desabilitado: linha de apoio depois da descrição (interno do `ListItem`). */
export function ListItemReason({ children }: { children: string }): ReactElement | null {
  const item = useItem("ListItemReason");
  if (!item) return null;
  return (
    <span
      data-slot="list-item-reason"
      className={cn(
        textSpan,
        "row-start-3 mt-0.5 text-meta text-muted-foreground",
        item.partClass("reason"),
      )}
    >
      {children}
    </span>
  );
}
