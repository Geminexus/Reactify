import {
  useCallback,
  useEffect,
  useContext,
  useRef,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";

import type { DensityStep, KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { assignRef } from "../../../lib/assign-ref";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { warnOnce } from "../../../lib/dev-warning";
import { textOf } from "../../../lib/item-text";
import { listRowDensityTables } from "../../../lib/density-tables";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import { IconSlot } from "../../../lib/icon-slot";
import { usePresenceItem } from "../../../lib/presence-list";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  resolvePartClass,
  type ClassNames,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import {
  ListItemActions,
  ListItemContext,
  ListItemCover,
  ListItemDescription,
  ListItemDetails,
  ListItemMedia,
  ListItemMeta,
  ListItemPosition,
  ListItemReason,
  ListItemStatus,
  ListItemTitle,
  ListRowContext,
  listItemGridClass,
  type ListItemContextValue,
  type ListItemMetaLayout,
  type ListItemPartName,
} from "./list-item-parts";
import { ListItemHandle, reorderItemClass } from "./list-item-handle";
import { ListItemSwipe, swipeItemClass } from "./list-item-swipe";
import { useItemFocusHandoff } from "./use-item-focus-handoff";

// Dentro da `List` em linhas, a densidade do item fala a escala da célula,
// como a do `ul`: a classe redefine o `--density-row-padding-y` no próprio
// `li`, que o lê pelo `inherit`. O `inherit` do item não toca a variável
// (fica a do `ul`). Fora da lista (ou na grade), a escala da linha.
const itemCellDensityTables = withoutInherit(listRowDensityTables);

function withoutInherit(tables: ResponsiveTables<DensityStep>): ResponsiveTables<DensityStep> {
  const strip = (table: ResponsiveTables<DensityStep>["screen"]) =>
    Object.fromEntries(
      Object.entries(table).map(([breakpoint, row]) => [breakpoint, { ...row, inherit: "" }]),
    ) as ResponsiveTables<DensityStep>["screen"];
  return { screen: strip(tables.screen), container: strip(tables.container) };
}

function useItemDensityClass(
  density: Responsive<KitDensity> | undefined,
  inListRows: boolean,
): string {
  const rowClass = useDensityClass(inListRows ? undefined : density, "row", "ListItem.density");
  const cellClass = useResponsiveClasses(
    inListRows ? density : undefined,
    itemCellDensityTables,
    "inherit",
    "ListItem.density",
  );
  return cn(rowClass, cellClass);
}

export type { ListItemMetaLayout } from "./list-item-parts";

/** As props do ListItem que aceitam valor por breakpoint. */
export const listItemResponsiveProps = ["density"] as const;

export interface ListItemProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children" | "onClick">, KitCommonProps {
  /** A raiz: uma `div` solta, ou o `li` da linha dentro da `List`. */
  ref?: Ref<HTMLElement>;
  /**
   * Título do item, em UI; quebra linha inteiro, sem corte. Com `title`, o
   * item é montado por props (e os `children` são o conteúdo extra sob o
   * texto); sem ele, os `children` são as partes (`ListItemTitle`,
   * `ListItemDescription`…) e cada uma se posiciona sozinha na grade.
   */
  title?: ReactNode;
  /**
   * Texto de apoio na linha de baixo: começa na coluna do título e vai até a
   * borda direita. Quebra inteiro: nunca é cortado.
   */
  description?: ReactNode;
  /** Terceira linha: dados secundários (cliente, data, valor). */
  details?: ReactNode;
  /** Ícone antes do texto, alinhado à primeira linha do título. Decorativo. */
  icon?: ReactNode;
  /**
   * Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do
   * item. Não é escondida do leitor de tela: um texto `sr-only` dentro dela é
   * lido. Com `media`, o `icon` não aparece. Na forma por props, entra sem
   * placa nem tamanho; para controlá-los, componha com `ListItemMedia`.
   */
  media?: ReactNode;
  /**
   * Capa do item (`ListItemCover`): no cartão da grade da `List`, no topo, de
   * ponta a ponta; nas linhas e fora da `List`, a miniatura de 56px na casa
   * da mídia. Com `media`, a capa só aparece na grade.
   */
  cover?: ReactNode;
  /**
   * Dado curto na ponta (data, contagem, indicador), antes das ações. No
   * padrão, na linha do título, e nunca desce; com `metaLayout="column"`, em
   * coluna própria, ao lado do título e da descrição.
   */
  meta?: ReactNode;
  /**
   * Onde o `meta` fica. `inline` (o padrão): na linha do título, e a
   * descrição usa a linha de baixo inteira. `column`: numa coluna própria que
   * ocupa as linhas do título e da descrição; cada filho de bloco (`div`) do
   * `meta` é uma linha (o código e o pacote embaixo), e a descrição para
   * antes dela. Aceita padrão pelo `KitDefaults` (chave `ListItem`).
   */
  metaLayout?: ListItemMetaLayout;
  /**
   * Situação do registro, em geral um `Chip`. De `sm` do contêiner para cima
   * fica na ponta, na linha do título; abaixo, em linha própria sob o texto.
   */
  status?: ReactNode;
  /** Botões do item, na ponta direita. */
  actions?: ReactNode;
  /** Com `title`: conteúdo extra sob o texto. Sem `title`: as partes do item. */
  children?: ReactNode;
  /**
   * O nome do item quando o título não é texto. Com o título em nó e as
   * `actions` em config (`ListItemActions`), é o nome do menu; sem ele, avisa
   * em dev e o menu usa `messages.moreActions`.
   */
  textValue?: string;
  /**
   * Destino ao abrir o item: o título vira o link do `linkRenderer`, e o item
   * todo é a área de clique. Com `onClick` junto, vale o `href` (aviso em dev).
   */
  href?: string | undefined;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado (Enter e Espaço
   * abrem). Não é o clique nativo da raiz, que pegaria o das ações e dos links
   * de dentro.
   */
  onClick?: (() => void) | undefined;
  /**
   * Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só
   * isso não basta como sinal: o pai soma um segundo (o fundo e o fio da
   * linha da List, o visto à direita da opção do Autocomplete). O item
   * só marca o estado (`data-selected`) para o estilo; na `List`, a linha leva
   * `aria-current="true"`.
   */
  selected?: boolean;
  /**
   * Item indisponível: sem link nem clique, as ações inertes, e a mídia, o
   * título e as ações esmaecem. Com texto, ele é o motivo: aparece como linha
   * de apoio depois da descrição e é lido pelo leitor de tela. A descrição e
   * o `meta` ficam com o contraste normal. Na `List`, sem motivo nem
   * descrição, avisa em dev.
   */
  disabled?: boolean | string;
  /**
   * Respiro vertical. Solto, na escala de linha (4, 8 e 12px). Dentro de uma
   * `List` em linhas, na escala da célula (8, 12 e 16px), a mesma da
   * `List.density`, para o item não destoar dos irmãos; sem a prop nem padrão
   * (`KitDefaults`), herda a da lista. Fora dela, sem a prop nem padrão, segue
   * o `data-density` do ancestral (`default` sem nenhum). Aceita valor por
   * breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com
   * `{ mobile: v }`, acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /** Classes extras na raiz do item. */
  className?: string;
  /**
   * Classes por parte (`listItemParts`). A parte que não aparece não recebe
   * classe. Cada parte aceita texto ou função do estado (`ListItemClassState`):
   * `{ title: ({ selected }) => (selected ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<ListItemPart, ListItemClassState>;
}

/**
 * O estado que a função de cada parte em `classNames` recebe, com os mesmos
 * nomes dos `data-*` da raiz (`listItemStates`).
 */
export interface ListItemClassState {
  selected: boolean;
  disabled: boolean;
}

/** As partes do ListItem que aceitam classe em `classNames`. */
export const listItemParts = [
  "handle",
  "position",
  "cover",
  "media",
  "title",
  "description",
  "reason",
  "details",
  "meta",
  "status",
  "actions",
  "swipe",
] as const;
export type ListItemPart = (typeof listItemParts)[number];

/** Os atributos `data-*` estáveis do ListItem (`StateAttribute`), na raiz. */
export const listItemStates = [
  { part: "root", attr: "data-selected", when: "Item escolhido (`selected`)." },
  { part: "root", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
  {
    part: "root",
    attr: "data-grabbed",
    when: "Na `List reorderable`: a linha pega pela alça, pelo teclado, até soltar ou cancelar.",
  },
  {
    part: "root",
    attr: "data-dragging",
    when: "Na `List reorderable`: a linha que está sendo arrastada pelo ponteiro.",
  },
  {
    part: "root",
    attr: "data-drop",
    values: ["before", "after"],
    when: "Na `List reorderable`: a linha vizinha do lugar onde a arrastada cai, e de que lado.",
  },
  {
    part: "root",
    attr: "data-swiping",
    when: "Na `List` com `swipeActions`: a linha acompanhando o dedo.",
  },
  {
    part: "root",
    attr: "data-swipe-side",
    values: ["start", "end"],
    when: "Durante o deslize: o lado da ação que aparece.",
  },
  {
    part: "root",
    attr: "data-swipe-armed",
    when: "Durante o deslize: passou do limiar, e soltar executa a ação.",
  },
  {
    part: "root",
    attr: "data-swipe-pending",
    when: "A ação de deslizar assíncrona em andamento (a linha fica `aria-busy`).",
  },
  {
    part: "root",
    attr: "data-meta-layout",
    values: ["inline", "column"],
    when: "Onde o `meta` fica (`metaLayout`).",
  },
] as const satisfies readonly StateAttribute<ListItemPart>[];

/**
 * Conteúdo de um item de lista: posição, mídia, título, descrição, detalhes,
 * `meta`, `status` e ações, numa grade de seis colunas (posição, mídia, texto,
 * meta, status, ações). Sem papel ARIA próprio: a peça que o usa (opção do
 * Autocomplete, linha da List, comando da CommandPalette) dá o papel; dentro da
 * `List`, a raiz é o `li` da linha.
 *
 * Duas formas sobre o mesmo desenho. Por props (com `title`), os `children`
 * são o conteúdo extra sob o texto, e na `List ordered` a posição entra
 * sozinha. Composta (sem `title`), os `children` são
 * as partes, cada uma posicionada sozinha: `ListItemPosition`, `ListItemCover`, `ListItemMedia`,
 * `ListItemTitle`, `ListItemDescription`, `ListItemDetails`, `ListItemMeta`,
 * `ListItemStatus` e `ListItemActions`. Props nativas e eventos chegam à raiz.
 *
 * A mídia ocupa todas as linhas, e a sobra de uma mídia alta vai para a última
 * linha: o título e a descrição ficam colados em qualquer altura de mídia.
 *
 * `href` ou `onClick` fazem o título virar link ou botão esticado (o item todo
 * é a área de clique). Desabilitado (`disabled`, com ou sem motivo) tira o link
 * e o clique e esmaece a mídia, o título e as ações.
 *
 * `density` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `ListItem`, ou a `global`); a prop ou o padrão vencem o `data-density` do
 * ancestral. Na mesma chave, `className` e `classNames` somam às da
 * instância. O padrão `KitDefaults.ListItem.density` chega também aos itens da
 * paleta de comandos e das opções do `Select` e do `Autocomplete`.
 *
 * @example
 * <ListItem title="Pedido 1042" description="Entrega prevista para sexta" meta="há 2 dias" />
 *
 * @example
 * <ListItem href="/produtos/42" textValue="Cadeira de escritório">
 *   <ListItemMedia size="auto" frame="none" className="w-12 font-mono">CAD-042</ListItemMedia>
 *   <ListItemTitle>Cadeira de escritório</ListItemTitle>
 *   <ListItemDescription>Móveis Alfa, Móveis Beta</ListItemDescription>
 *   <ListItemStatus>Em estoque</ListItemStatus>
 *   <ListItemActions actions={actions} />
 * </ListItem>
 */
export function ListItem(allProps: ListItemProps) {
  const row = useContext(ListRowContext);
  const {
    title,
    description,
    children,
    textValue,
    href,
    onClick,
    density,
    metaLayout = "inline",
    selected = false,
    disabled: disabledProp = false,
    className,
    classNames,
    ref,
    // As partes da forma por props saem de `allProps`; aqui só as da raiz.
    icon: _icon,
    media: _media,
    cover: _cover,
    details: _details,
    meta: _meta,
    status: _status,
    actions: _actions,
    ...rest
  } = useKitDefaults(
    "ListItem",
    // Dentro da List, a densidade da lista vale onde o item não diz nada.
    { ...allProps, density: allProps.density ?? row?.density },
    { density: SUBTREE_DENSITY },
  );
  const densityClassName = useItemDensityClass(density, row !== null && row.layout !== "grid");
  // Entrada, saída e deslize dentro da `List` (`PresenceList`); fora dela, só a ref.
  const node = useRef<HTMLElement | null>(null);
  const presence = usePresenceItem(useMergedNodeRef(node, ref));
  useItemFocusHandoff(node, presence["data-presence"] === "exit", row !== null);
  const disabled = Boolean(disabledProp);
  const reason = disabledReasonText(disabledProp);
  const composed = title === undefined;
  const open = onClick ?? row?.onOpen;
  useEffect(() => {
    if (row?.claimed) row.claimed.current = true;
  });
  const state: ListItemClassState = { selected, disabled };
  const seen = useRef({
    title: false,
    titleIsNode: false,
    description: false,
    actionsConfig: false,
    position: false,
  }).current;
  const [titleText, setTitleText] = useState(() => textOf(title, undefined, undefined));
  useItemWarnings({
    seen,
    composed,
    row: row !== null,
    disabled,
    reason,
    href,
    onClick,
    open,
    textValue,
    hasDescription: description !== undefined && description !== null && description !== false,
    position: row?.position,
  });
  const context: ListItemContextValue = {
    title,
    titleText,
    setTitleText,
    textValue,
    row,
    href: disabled ? undefined : href,
    onClick: disabled || href !== undefined ? undefined : onClick,
    disabled,
    seen,
    metaLayout,
    partClass: (name: ListItemPartName) =>
      cn(
        name === "title" && selected && "font-semibold",
        resolvePartClass(classNames?.[name], state),
        // As `classNames` da List somam às mesmas partes do item.
        row?.classNames?.[name],
      ) || undefined,
  };
  const interactive = !disabled && (href !== undefined || open !== undefined);
  const rootProps = mergeSlotProps<ComponentProps<"div">>(
    row?.itemProps as Partial<ComponentProps<"div">> | undefined,
    rest as Partial<ComponentProps<"div">>,
  );
  const rootClass = cn(
    listItemGridClass,
    row && "group/list-item motion-presence",
    // O foco do link ou do botão esticado do título acende o item inteiro, para
    // dentro (`-inset`): as linhas se encostam. Só o do título: um link de
    // `details` tem o próprio anel.
    "has-[[data-slot=list-item-title]_a:focus-visible]:focus-outline-inset has-[[data-slot=list-item-title]_button:focus-visible]:focus-outline-inset",
    // O fio recuado: um pseudo-elemento de grade, da coluna do texto até a borda
    // direita do item, colado embaixo. Começa onde o texto começa, qualquer que
    // seja a mídia, sem depender do padding.
    row?.divider === "inset" &&
      row.layout !== "grid" &&
      "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:col-start-3 before:border-b before:border-border before:content-[''] last:before:hidden",
    row?.rowClassName?.({ selected, interactive }),
    row?.reorder && reorderItemClass,
    row?.swipe && swipeItemClass,
    densityClassName,
    row?.classNames?.item,
    rootProps.className,
    className,
  );
  const body = (
    // O contexto da linha não passa adiante: um `ListItem` aninhado é uma `div`.
    <ListRowContext value={null}>
      <ListItemContext value={context}>
        {composed ? children : <ListItemPropsBody {...allProps} selected={selected} />}
        {reason ? <ListItemReason>{reason}</ListItemReason> : null}
        {/* O item desabilitado não move: guarda o lugar da alça, sem ela. */}
        {row?.reorder && !disabled ? <ListItemHandle reorder={row.reorder} /> : null}
        {row?.swipe ? <ListItemSwipe swipe={row.swipe} /> : null}
      </ListItemContext>
    </ListRowContext>
  );
  const common = {
    ...rootProps,
    ref,
    className: rootClass,
    "data-slot": "list-item",
    "data-selected": selected || undefined,
    "data-disabled": disabled || undefined,
    "data-meta-layout": metaLayout,
  };
  if (row) {
    return (
      <li
        {...(common as ComponentProps<"li">)}
        {...row.reorder?.itemAttrs}
        {...presence}
        aria-current={selected ? "true" : undefined}
      >
        {body}
      </li>
    );
  }
  return <div {...(common as ComponentProps<"div">)}>{body}</div>;
}

// A `ref` do app somada à do item, que a entrega do foco lê.
function useMergedNodeRef(
  node: { current: HTMLElement | null },
  ref: Ref<HTMLElement> | undefined,
): (element: HTMLElement | null) => void {
  return useCallback(
    (element) => {
      node.current = element;
      assignRef(ref, element);
    },
    [node, ref],
  );
}

// Os avisos de dev, depois de montar: as partes já se registraram em `seen`.
function useItemWarnings(input: {
  seen: ListItemContextValue["seen"];
  composed: boolean;
  row: boolean;
  disabled: boolean;
  reason: string | undefined;
  href: string | undefined;
  onClick: (() => void) | undefined;
  open: (() => void) | undefined;
  textValue: string | undefined;
  hasDescription: boolean;
  /** A posição da `List ordered` (`undefined` fora dela). */
  position: number | undefined;
}) {
  const { seen, composed, row, disabled, reason, href, onClick, open, textValue, hasDescription } =
    input;
  const { position } = input;
  if (href !== undefined && onClick !== undefined) {
    warnOnce(
      "ListItem: `href` e `onClick` juntos; vale o `href`. Use um só: `href` para ir a outra página, `onClick` para abrir algo na mesma tela.",
    );
  }
  useEffect(() => {
    if (composed && (href !== undefined || open !== undefined) && !disabled && !seen.title) {
      warnOnce(
        "ListItem: `href` ou `onClick` sem `ListItemTitle`; ponha um `ListItemTitle` nos filhos, que leva o link ou o botão.",
      );
    }
    if (row && disabled && !reason && !hasDescription && !seen.description) {
      warnOnce(
        'ListItem: item com `disabled` sem motivo nem descrição; diga o motivo (`disabled="Sem estoque"`), que fica legível e é lido pelo leitor de tela.',
      );
    }
    if (seen.actionsConfig && seen.titleIsNode && textValue === undefined) {
      warnOnce(
        "ListItem: título que não é texto e menu de `actions` sem nome; passe `textValue` (o menu usa `messages.moreActions` até lá).",
      );
    }
    if (composed && position !== undefined && !seen.position) {
      warnOnce(
        "ListItem: na `List ordered`, o item composto sem `ListItemPosition` não mostra a posição; ponha um `<ListItemPosition />` nos filhos (ou monte o item por props, com `title`).",
      );
    }
    if (seen.actionsConfig && !seen.title && textValue === undefined) {
      warnOnce(
        "ListItemActions: o menu de `actions` pede o nome do item; passe `textValue` ao `ListItem`.",
      );
    }
  });
}

// A forma por props (com `title`): cada prop vira a parte dela.
function ListItemPropsBody(props: ListItemProps) {
  const {
    icon,
    media,
    cover,
    title,
    description,
    details,
    meta,
    status,
    actions,
    children,
    selected,
  } = props;
  const item = useContext(ListItemContext);
  // Na grade, a capa vai ao topo junto com a mídia; nas linhas, só sem mídia.
  const grid = item?.row?.layout === "grid";
  const showCover = Boolean(cover) && (grid || !media);
  // Nas linhas, a miniatura toma a casa do ícone.
  const coverInCell = showCover && !grid;
  return (
    <>
      {/* Na `List ordered`, a posição do contexto; fora dela, não desenha. */}
      <ListItemPosition />
      {showCover ? <ListItemCover>{cover}</ListItemCover> : null}
      {media ? (
        <ListItemMedia size="auto" frame="none">
          {media}
        </ListItemMedia>
      ) : icon && !coverInCell ? (
        <IconSlot
          className={cn(
            "col-start-2 row-[1/-1] me-3 h-lh text-ui",
            selected ? "text-foreground" : "text-muted-foreground",
            item?.disabled && "opacity-50",
            item?.partClass("media"),
          )}
        >
          {icon}
        </IconSlot>
      ) : null}
      {/* Escolhido: o título vai ao peso 600, na cor do texto (a cor da marca
          num título leria como link). */}
      <ListItemTitle>{title}</ListItemTitle>
      {description ? <ListItemDescription>{description}</ListItemDescription> : null}
      {details ? <ListItemDetails>{details}</ListItemDetails> : null}
      {meta ? <ListItemMeta>{meta}</ListItemMeta> : null}
      {status ? <ListItemStatus>{status}</ListItemStatus> : null}
      {actions ? <ListItemActions>{actions}</ListItemActions> : null}
      {children ? (
        // Moldura interna do extra da forma por props.
        <div
          data-slot="list-item-extra"
          className="col-start-3 col-end-[-1] row-start-5 mt-0.5 flex min-w-0 flex-col gap-0.5"
        >
          {children}
        </div>
      ) : null}
    </>
  );
}
