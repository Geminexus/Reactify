import {
  useEffect,
  useContext,
  useMemo,
  useRef,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { motion } from "motion/react";

import type { KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { warnOnce } from "../../../lib/dev-warning";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import { IconSlot } from "../../../lib/icon-slot";
import { listItemPresence } from "../../../lib/presence";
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
  ListItemDescription,
  ListItemDetails,
  ListItemMedia,
  ListItemMeta,
  ListItemReason,
  ListItemStatus,
  ListItemTitle,
  ListRowContext,
  listItemGridClass,
  type ListItemContextValue,
  type ListItemPartName,
} from "./list-item-parts";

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
  /** Dado curto à direita do título (data, contagem, indicador), antes das ações; nunca desce. */
  meta?: ReactNode;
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
  href?: string;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado (Enter e Espaço
   * abrem). Não é o clique nativo da raiz, que pegaria o das ações e dos links
   * de dentro.
   */
  onClick?: () => void;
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
   * Respiro vertical, na escala de linha. Sem a prop nem padrão (`KitDefaults`), segue o `data-density`
   * do ancestral (`default` sem nenhum). Aceita valor por breakpoint (`{ base:
   * "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`,
   * acima do celular volta ao padrão.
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
  "position",
  "media",
  "title",
  "description",
  "details",
  "meta",
  "status",
  "actions",
] as const;
export type ListItemPart = (typeof listItemParts)[number];

/** Os atributos `data-*` estáveis do ListItem (`StateAttribute`), na raiz. */
export const listItemStates = [
  { part: "root", attr: "data-selected", when: "Item escolhido (`selected`)." },
  { part: "root", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
] as const satisfies readonly StateAttribute<ListItemPart>[];

/**
 * Conteúdo de um item de lista: posição, mídia, título, descrição, detalhes,
 * `meta`, `status` e ações, numa grade de seis colunas (posição, mídia, texto,
 * meta, status, ações). Sem papel ARIA próprio: a peça que o usa (opção do
 * Autocomplete, linha da List, comando da CommandPalette) dá o papel; dentro da
 * `List`, a raiz é o `li` da linha.
 *
 * Duas formas sobre o mesmo desenho. Por props (com `title`), os `children`
 * são o conteúdo extra sob o texto. Composta (sem `title`), os `children` são
 * as partes, cada uma posicionada sozinha: `ListItemPosition`, `ListItemMedia`,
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
 * instância.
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
  // Dentro da List, a densidade da lista vale onde o item não diz nada.
  const withRowDensity = useMemo(
    () => ({ ...allProps, density: allProps.density ?? row?.density }),
    [allProps, row?.density],
  );
  const {
    icon,
    media,
    title,
    description,
    details,
    meta,
    status,
    actions,
    children,
    textValue,
    href,
    onClick,
    density,
    selected = false,
    disabled: disabledProp = false,
    className,
    classNames,
    ref,
    ...rest
  } = useKitDefaults("ListItem", withRowDensity, { density: SUBTREE_DENSITY });
  const densityClassName = useDensityClass(density, "row", "ListItem.density");
  const disabled = Boolean(disabledProp);
  const reason = disabledReasonText(disabledProp);
  const composed = title === undefined;
  const open = onClick ?? row?.onOpen;
  const state: ListItemClassState = { selected, disabled };
  const titleSeen = useRef(false);
  if (href !== undefined && onClick !== undefined) {
    warnOnce(
      "ListItem: `href` e `onClick` juntos; vale o `href`. Use um só: `href` para ir a outra página, `onClick` para abrir algo na mesma tela.",
    );
  }
  if (row && disabled && !reason && !description && !composed) {
    warnOnce(
      'ListItem: item com `disabled` sem motivo nem `description`; diga o motivo (`disabled="Sem estoque"`), que fica legível e é lido pelo leitor de tela.',
    );
  }
  // Na forma composta, sem `ListItemTitle` não há onde pôr o link nem o botão.
  const needsTitle = composed && (href !== undefined || open !== undefined) && !disabled;
  useEffect(() => {
    if (needsTitle && !titleSeen.current) {
      warnOnce(
        "ListItem: `href` ou `onClick` sem `ListItemTitle`; ponha um `ListItemTitle` nos filhos, que leva o link ou o botão.",
      );
    }
  });
  const context: ListItemContextValue = {
    title,
    textValue,
    href: disabled ? undefined : href,
    onClick: disabled || href !== undefined ? undefined : onClick,
    disabled,
    titleSeen,
    inList: row !== null,
    partClass: (name: ListItemPartName) =>
      cn(
        name === "title" && selected && "font-semibold",
        resolvePartClass(classNames?.[name], state),
        // As `classNames` da List somam às partes que ela também nomeia.
        name === "media" || name === "actions" || name === "details"
          ? row?.classNames?.[name]
          : undefined,
      ) || undefined,
  };
  const interactive = !disabled && (href !== undefined || open !== undefined);

  const rootProps = mergeSlotProps<ComponentProps<"div">>(
    row?.itemProps as Partial<ComponentProps<"div">> | undefined,
    rest as Partial<ComponentProps<"div">>,
  );
  const rootClass = cn(
    listItemGridClass,
    row && "group/list-item relative",
    row?.rowClassName?.({ selected, interactive }),
    densityClassName,
    row?.classNames?.item,
    rootProps.className,
    className,
  );
  const body = (
    <ListItemContext value={context}>
      {composed ? (
        children
      ) : (
        <>
          {media ? (
            <ListItemMedia size="auto" frame="none">
              {media}
            </ListItemMedia>
          ) : icon ? (
            <IconSlot
              className={cn(
                "col-start-2 row-[1/-1] mr-3 h-lh text-ui",
                selected ? "text-foreground" : "text-muted-foreground",
                disabled && "opacity-50",
                context.partClass("media"),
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
      )}
      {reason ? <ListItemReason>{reason}</ListItemReason> : null}
      {row?.divider === "inset" && row.layout !== "grid" ? (
        // O fio recuado: começa onde o texto começa, qualquer que seja a mídia, e
        // desce até a borda do item (a sobra do respiro vertical).
        <span
          aria-hidden
          className="pointer-events-none col-start-3 col-end-[-1] row-start-7 -mr-3 -mb-(--density-row-padding-y) self-end border-b border-border group-last/list-item:hidden"
        />
      ) : null}
    </ListItemContext>
  );
  const common = {
    ...rootProps,
    ref,
    className: rootClass,
    "data-slot": "list-item",
    "data-selected": selected || undefined,
    "data-disabled": disabled || undefined,
  };
  if (row) {
    return (
      <motion.li
        {...(common as object)}
        {...listItemPresence()}
        aria-current={selected ? "true" : undefined}
      >
        {body}
      </motion.li>
    );
  }
  return <div {...(common as ComponentProps<"div">)}>{body}</div>;
}
