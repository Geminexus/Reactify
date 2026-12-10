import {
  cloneElement,
  Fragment,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "../../../primitives/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { cn } from "../../../lib/utils";
import {
  renderSlot,
  type ClassNames,
  type ItemDomProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import { actionName } from "../../actions/action-menu/action-config";
import { textOf } from "../../../lib/item-text";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";

export interface BreadcrumbConfig {
  /**
   * O texto do nível, ou um nó (ícone, selo, texto com destaque). Com um nó,
   * passe `textValue`: ele dá o nome acessível, a dica do texto cortado e o
   * item do menu do `…`.
   */
  label: ReactNode;
  /** O texto do `label` quando ele é um nó (nome acessível e dica do corte). */
  textValue?: string;
  /**
   * Link pronto. O último item é a página atual e ignora o `href`; um nível do
   * meio sem `href` (seção sem página própria) vira texto, sem link.
   */
  href?: string;
  /**
   * Ícone antes do rótulo (elemento de qualquer biblioteca). Fica
   * dentro do link (ou da página atual), com o rótulo, no mesmo alvo de
   * clique; é decorativo: o nome acessível continua o `label`.
   */
  icon?: ReactNode;
}

/** O estado de um nível para o `itemProps`. */
export interface BreadcrumbItemState {
  /** Posição do nível na lista `items` (0 na raiz). */
  index: number;
  /** É a página atual (o último nível). */
  current: boolean;
}

/**
 * Props do elemento do nível (o link, a página atual ou o texto do meio):
 * pré-carregar a rota no hover, marcar para teste. O kit vence nos atributos
 * que ele põe (`aria-current`, `aria-label`, `data-current`); `className` e
 * `style` somam e os eventos encadeiam, o do kit primeiro. Nos níveis
 * com link, as props chegam ao `linkRenderer`.
 */
export type BreadcrumbItemPropsFn = (
  item: BreadcrumbConfig,
  state: BreadcrumbItemState,
) => ItemDomProps | undefined;

export interface BreadcrumbsProps extends Omit<ComponentProps<"nav">, "children">, KitCommonProps {
  /** Os níveis da trilha, da raiz à página atual (o último item). */
  items: ReadonlyArray<BreadcrumbConfig>;
  /**
   * Máximo de níveis à vista (mínimo 2; sem ele, todos). Passando disso,
   * ficam o primeiro nível, um botão `…` e os últimos `maxItems - 1`; os do
   * meio abrem num menu de links.
   */
  maxItems?: number;
  /** Classes extras na raiz da trilha (o `nav`). */
  className?: string;
  /**
   * Classes por parte (`breadcrumbsParts`): `list` (a lista), `item` (cada
   * `li` de nível), `link` (os níveis com link), `current` (a página atual),
   * `separator` (o separador entre níveis), `icon` (a casa do ícone do nível)
   * e `ellipsis` (o botão `…` da trilha recolhida). O `list` troca o
   * espaçamento a partir de `sm` (640px): para vencer, use a mesma variante
   * (`sm:gap-4`). O nível do meio sem `href` não é link nem página atual: não
   * recebe `link` nem `current`, só o `item` do `li` dele.
   */
  classNames?: ClassNames<BreadcrumbsPart>;
  /**
   * Conteúdo por parte. `separator`, entre níveis: recebe `{ index }` (0 no
   * primeiro separador) e o padrão, que é `icons.separator` (o mesmo ícone da
   * seta do Stepper). `level`, o nível inteiro, com `renderDefault`.
   */
  slots?: Slots<{
    /**
     * O nível inteiro (o link, a página atual ou o texto do meio, com ícone,
     * corte e dica); o `li` e o separador ficam com o kit. `renderDefault`
     * devolve o nível do kit, para embrulhar ou somar um selo; sem chamá-lo,
     * o nível some e o app desenha o dele (o `itemProps` e as classes de
     * `link` e `current` não valem nele). Os níveis do menu do `…` ficam de
     * fora: seguem o desenho do kit.
     */
    level: {
      item: BreadcrumbConfig;
      /** Posição do nível em `items` (0 na raiz). */
      index: number;
      /** É a página atual (o último nível). */
      current: boolean;
    };
    separator: {
      index: number;
      /** O nível que o separador fecha; `undefined` quando fecha o grupo do `…`. */
      item?: BreadcrumbConfig;
      /** O próximo nível é a página atual. */
      current: boolean;
    };
  }>;
  /**
   * Props do elemento de cada nível (o link, a página atual ou o texto sem
   * link) e dos links do menu do `…`: eventos, `data-*`, `aria-*`, `className`.
   *
   * @example
   * itemProps={(item) => ({ onPointerEnter: () => prefetch(item.href) })}
   */
  itemProps?: BreadcrumbItemPropsFn;
}

/** Os `data-*` de estado que a trilha põe, com a parte e quando aparecem. */
export const breadcrumbsStates = [
  {
    part: "current",
    attr: "data-current",
    when: "A página atual (o último nível; também `aria-current`).",
  },
] as const satisfies readonly StateAttribute<BreadcrumbsPart>[];

/** As partes do Breadcrumbs que aceitam classe em `classNames`. */
export const breadcrumbsParts = [
  "list",
  "item",
  "link",
  "current",
  "separator",
  "icon",
  "ellipsis",
] as const;
export type BreadcrumbsPart = (typeof breadcrumbsParts)[number];

interface IndexedItem {
  item: BreadcrumbConfig;
  /** A posição do nível em `items`. */
  index: number;
}

type Entry = ({ kind: "item" } & IndexedItem) | { kind: "hidden"; items: IndexedItem[] };

/** Recolhe o meio da trilha: o primeiro, o grupo oculto e os últimos `maxItems - 1`. */
function visibleEntries(items: ReadonlyArray<BreadcrumbConfig>, maxItems?: number): Entry[] {
  if (maxItems !== undefined && maxItems < 2) {
    throw new Error(`Breadcrumbs: maxItems must be at least 2, received ${maxItems}`);
  }
  const indexed = items.map((item, index): IndexedItem => ({ item, index }));
  const asItems = (list: IndexedItem[]): Entry[] =>
    list.map((entry) => ({ kind: "item", ...entry }));
  if (maxItems === undefined || items.length <= maxItems) return asItems(indexed);
  const tail = maxItems - 1;
  return [
    ...asItems(indexed.slice(0, 1)),
    { kind: "hidden", items: indexed.slice(1, items.length - tail) },
    ...asItems(indexed.slice(items.length - tail)),
  ];
}

/**
 * Trilha de navegação a partir de links prontos; não conhece o router: o link
 * vem do `KitProvider` (sem ele, `<a href>`).
 *
 * `maxItems`, `className`, `classNames` e `slots` aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `Breadcrumbs`) e somam às da
 * instância.
 */
export function Breadcrumbs(allProps: BreadcrumbsProps) {
  const { items, maxItems, className, classNames, slots, itemProps, ...rest } = useKitDefaults(
    "Breadcrumbs",
    allProps,
  );
  const { messages, icons } = useKit();
  const entries = visibleEntries(items, maxItems);
  return (
    <Breadcrumb
      aria-label={messages.breadcrumbs}
      {...rest}
      data-slot="breadcrumbs"
      className={className}
    >
      <BreadcrumbList
        data-slot="breadcrumbs-list"
        className={cn("text-ui sm:gap-2", classNames?.list)}
      >
        {entries.map((entry, index) => {
          const isLast = index === entries.length - 1;
          return (
            <Fragment key={entry.kind === "item" ? entry.index : "hidden"}>
              {/* O separador fica dentro do nível que ele fecha: a trilha que quebra
                  em linhas nunca começa uma linha com a seta. */}
              <BreadcrumbItem
                data-slot="breadcrumbs-item"
                className={cn("min-w-0 sm:gap-2", classNames?.item)}
              >
                {entry.kind === "item" ? (
                  <Level
                    item={entry.item}
                    index={entry.index}
                    isLast={isLast}
                    classNames={classNames}
                    itemProps={itemProps}
                    slots={slots}
                  />
                ) : (
                  <HiddenLevels items={entry.items} classNames={classNames} itemProps={itemProps} />
                )}
                {!isLast && (
                  <span
                    data-slot="breadcrumbs-separator"
                    aria-hidden
                    className={cn("shrink-0 [&>svg]:size-3.5", classNames?.separator)}
                  >
                    {renderSlot(
                      slots?.separator,
                      {
                        index,
                        item: entry.kind === "item" ? entry.item : undefined,
                        current: index === entries.length - 2,
                      },
                      () => icons.separator,
                    )}
                  </span>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

interface LevelProps {
  item: BreadcrumbConfig;
  index: number;
  isLast: boolean;
  classNames?: ClassNames<BreadcrumbsPart>;
  itemProps?: BreadcrumbItemPropsFn;
  slots?: BreadcrumbsProps["slots"];
}

// O estado do nível é só do kit: o app não marca `aria-current` nem `data-current`.
const levelOwnedKeys = ["aria-current", "data-current"] as const;

/** As props do elemento do nível: as do kit (nome acessível) com as do `itemProps` do app. */
function levelProps(
  item: BreadcrumbConfig,
  state: BreadcrumbItemState,
  itemProps: BreadcrumbItemPropsFn | undefined,
  own: Record<string, unknown> = {},
) {
  // Rótulo em nó: o `textValue` é o nome acessível; texto (ou texto e número)
  // já o é. O mesmo critério das ações (`actionName`).
  const kit = { ...own, "aria-label": actionName(item) };
  return mergeItemProps(kit, itemProps?.(item, state), levelOwnedKeys);
}

// Sem o recuo negativo do `TruncatedText` (margem -0,125em com o mesmo
// padding): dentro do `li` em `inline-flex`, o Chromium mede o nível mais
// estreito que o texto, e um rótulo curto ("Caixa 0458") cortava sozinho na
// linha. É uma troca consciente: sem o recuo, o anel de foco perde 0,125em
// à esquerda e a cauda de uma letra inicial como "j" pode cortar. O `pe-px`
// dá folga ao fim: com o nível numa posição fracionária, o recorte do
// `overflow` arredonda para o pixel e comia a última letra ("AppShell").
const levelClass = "ms-0 ps-0 pe-px rounded-sm focus-visible:focus-outline";

/**
 * O elemento do nível com o corte e o tooltip do texto inteiro; sem texto
 * (rótulo em nó sem `textValue`), o elemento sai sem tooltip.
 */
function truncated(text: string | undefined, className: string, render: ReactElement) {
  if (text === undefined) {
    return cloneElement(render as ReactElement<{ className?: string }>, {
      className: cn(
        (render.props as { className?: string } | undefined)?.className,
        "min-w-0 truncate",
        className,
      ),
    });
  }
  return <TruncatedText text={text} className={className} render={render} />;
}

/** Um nível da trilha; o `slots.level` troca o elemento, com o do kit em `renderDefault`. */
function Level({ slots, ...props }: LevelProps) {
  return renderSlot(
    slots?.level,
    { item: props.item, index: props.index, current: props.isLast },
    () => <DefaultLevel {...props} />,
  );
}

/** O nível do kit: ícone e o rótulo, como link ou como página atual. */
function DefaultLevel({ item, index, isLast, classNames, itemProps }: Omit<LevelProps, "slots">) {
  const { linkRenderer: renderLink } = useKit();
  const text = textOf(item.label, item.textValue, "Breadcrumbs");
  const state = { index, current: isLast };
  // O ícone vai dentro do elemento do nível (link ou página atual): o clique
  // no ícone navega e o nome acessível segue o rótulo.
  const icon = item.icon && (
    <IconSlot slot="breadcrumbs-icon" className={cn("me-1.5 align-middle", classNames?.icon)}>
      {item.icon}
    </IconSlot>
  );
  if (isLast) {
    // Sem teto próprio: a página atual só corta quando não cabe na linha
    // (a trilha quebra antes de cortar).
    return truncated(
      text,
      cn(levelClass, "max-w-full", classNames?.current),
      <BreadcrumbPage
        data-slot="breadcrumbs-current"
        {...levelProps(item, state, itemProps, { "data-current": "" })}
      >
        {icon}
        {item.label}
      </BreadcrumbPage>,
    );
  }
  if (!item.href) {
    // Nível do meio sem link (uma seção sem página própria): texto simples, sem
    // `aria-current` nem papel; só a última posição é a página atual. Herda o
    // tom da lista (o dos links em repouso) e a cor de `classNames.item`; não
    // tem hover nem cursor de link, para não parecer clicável.
    return truncated(
      text,
      cn(levelClass, "max-w-48"),
      <span {...levelProps(item, state, itemProps)}>
        {icon}
        {item.label}
      </span>,
    );
  }
  // O link é o próprio texto cortado: trunca, recebe o foco e abre o tooltip
  // com o nome inteiro.
  return truncated(
    text,
    cn(levelClass, "max-w-48 transition-colors hover:text-foreground", classNames?.link),
    renderLink(
      item.href,
      <>
        {icon}
        {item.label}
      </>,
      { "data-slot": "breadcrumbs-link", ...levelProps(item, state, itemProps) },
    ),
  );
}

interface HiddenLevelsProps {
  items: ReadonlyArray<IndexedItem>;
  classNames?: ClassNames<BreadcrumbsPart>;
  itemProps?: BreadcrumbItemPropsFn;
}

/** O botão `…` e o menu de links com os níveis do meio. */
function HiddenLevels({ items, classNames, itemProps }: HiddenLevelsProps) {
  const { linkRenderer: renderLink, messages } = useKit();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            data-slot="breadcrumbs-ellipsis"
            aria-label={messages.breadcrumbsHidden(items.length)}
            className={cn(
              // Alvo de 24px no botão; abaixo de `md`, a área de toque cresce por fora (`after:`).
              "relative inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-sm transition-colors after:absolute after:-inset-3 hover:text-foreground focus-visible:focus-outline md:after:hidden",
              classNames?.ellipsis,
            )}
          />
        }
      >
        <BreadcrumbEllipsis data-slot="breadcrumbs-ellipsis-icon" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto max-w-80 min-w-44">
        {items.map(({ item, index }) => {
          // O rótulo em nó sem `textValue` avisa também no nível escondido.
          textOf(item.label, item.textValue, "Breadcrumbs");
          return item.href ? (
            <DropdownMenuLinkItem
              key={index}
              render={renderLink(
                item.href,
                item.label,
                levelProps(item, { index, current: false }, itemProps),
              )}
              closeOnClick
            >
              {item.label}
            </DropdownMenuLinkItem>
          ) : (
            <DropdownMenuItem
              key={index}
              disabled
              {...levelProps(item, { index, current: false }, itemProps)}
            >
              {item.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
