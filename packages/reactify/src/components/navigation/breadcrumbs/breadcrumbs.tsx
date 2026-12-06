import { Fragment, type ComponentProps, type ReactNode } from "react";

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
import { renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";

export interface BreadcrumbConfig {
  label: string;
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
   * Conteúdo do `separator` entre níveis; recebe `{ index }` (0 no primeiro
   * separador) e o padrão, que é `icons.separator` (o mesmo ícone da seta do
   * Stepper).
   */
  slots?: Slots<{ separator: { index: number } }>;
}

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

type Entry =
  { kind: "item"; item: BreadcrumbConfig } | { kind: "hidden"; items: BreadcrumbConfig[] };

/** Recolhe o meio da trilha: o primeiro, o grupo oculto e os últimos `maxItems - 1`. */
function visibleEntries(items: ReadonlyArray<BreadcrumbConfig>, maxItems?: number): Entry[] {
  if (maxItems !== undefined && maxItems < 2) {
    throw new Error(`Breadcrumbs: maxItems must be at least 2, received ${maxItems}`);
  }
  const asItems = (list: ReadonlyArray<BreadcrumbConfig>): Entry[] =>
    list.map((item) => ({ kind: "item", item }));
  if (maxItems === undefined || items.length <= maxItems) return asItems(items);
  const tail = maxItems - 1;
  return [
    ...asItems(items.slice(0, 1)),
    { kind: "hidden", items: items.slice(1, items.length - tail) },
    ...asItems(items.slice(items.length - tail)),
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
  const { items, maxItems, className, classNames, slots, ...rest } = useKitDefaults(
    "Breadcrumbs",
    allProps,
  );
  const { messages, icons } = useKit();
  const entries = visibleEntries(items, maxItems);
  return (
    <Breadcrumb aria-label={messages.breadcrumbs} {...rest} className={className}>
      <BreadcrumbList className={cn("text-ui sm:gap-2", classNames?.list)}>
        {entries.map((entry, index) => {
          const isLast = index === entries.length - 1;
          return (
            <Fragment key={entry.kind === "item" ? `${index}-${entry.item.label}` : "hidden"}>
              {/* O separador fica dentro do nível que ele fecha: a trilha que quebra
                  em linhas nunca começa uma linha com a seta. */}
              <BreadcrumbItem className={cn("min-w-0 sm:gap-2", classNames?.item)}>
                {entry.kind === "item" ? (
                  <Level item={entry.item} isLast={isLast} classNames={classNames} />
                ) : (
                  <HiddenLevels items={entry.items} classNames={classNames} />
                )}
                {!isLast && (
                  <span
                    data-slot="breadcrumb-separator"
                    aria-hidden
                    className={cn("shrink-0 [&>svg]:size-3.5", classNames?.separator)}
                  >
                    {renderSlot(slots?.separator, { index }, () => icons.separator)}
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
  isLast: boolean;
  classNames?: ClassNames<BreadcrumbsPart>;
}

// Sem o recuo negativo do `TruncatedText` (margem -0,125em com o mesmo
// padding): dentro do `li` em `inline-flex`, o Chromium mede o nível mais
// estreito que o texto, e um rótulo curto ("Caixa 0458") cortava sozinho na
// linha. É uma troca consciente: sem o recuo, o anel de foco perde 0,125em
// à esquerda e a cauda de uma letra inicial como "j" pode cortar. O `pe-px`
// dá folga ao fim: com o nível numa posição fracionária, o recorte do
// `overflow` arredonda para o pixel e comia a última letra ("AppShell").
const levelClass = "ms-0 ps-0 pe-px rounded-sm focus-visible:focus-outline";

/** Um nível da trilha: ícone e o rótulo, como link ou como página atual. */
function Level({ item, isLast, classNames }: LevelProps) {
  const { linkRenderer: renderLink } = useKit();
  // O ícone vai dentro do elemento do nível (link ou página atual): o clique
  // no ícone navega e o nome acessível segue o rótulo.
  const icon = item.icon && (
    <IconSlot className={cn("me-1.5 align-middle", classNames?.icon)}>{item.icon}</IconSlot>
  );
  if (isLast) {
    // Sem teto próprio: a página atual só corta quando não cabe na linha
    // (a trilha quebra antes de cortar).
    return (
      <TruncatedText
        text={item.label}
        className={cn(levelClass, "max-w-full", classNames?.current)}
        render={
          <BreadcrumbPage>
            {icon}
            {item.label}
          </BreadcrumbPage>
        }
      />
    );
  }
  if (!item.href) {
    // Nível do meio sem link (uma seção sem página própria): texto simples, sem
    // `aria-current` nem papel; só a última posição é a página atual. Herda o
    // tom da lista (o dos links em repouso) e a cor de `classNames.item`; não
    // tem hover nem cursor de link, para não parecer clicável.
    return (
      <TruncatedText
        text={item.label}
        className={cn(levelClass, "max-w-48")}
        render={
          <span>
            {icon}
            {item.label}
          </span>
        }
      />
    );
  }
  // O link é o próprio texto cortado: trunca, recebe o foco e abre o tooltip
  // com o nome inteiro.
  return (
    <TruncatedText
      text={item.label}
      className={cn(
        levelClass,
        "max-w-48 transition-colors hover:text-foreground",
        classNames?.link,
      )}
      render={renderLink(
        item.href,
        <>
          {icon}
          {item.label}
        </>,
        {},
      )}
    />
  );
}

interface HiddenLevelsProps {
  items: ReadonlyArray<BreadcrumbConfig>;
  classNames?: ClassNames<BreadcrumbsPart>;
}

/** O botão `…` e o menu de links com os níveis do meio. */
function HiddenLevels({ items, classNames }: HiddenLevelsProps) {
  const { linkRenderer: renderLink, messages } = useKit();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={messages.breadcrumbsHidden(items.length)}
            className={cn(
              // Alvo de 24px no botão; abaixo de `md`, a área de toque cresce por fora (`after:`).
              "relative inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-sm transition-colors after:absolute after:-inset-3 hover:text-foreground focus-visible:focus-outline md:after:hidden",
              classNames?.ellipsis,
            )}
          />
        }
      >
        <BreadcrumbEllipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto max-w-80 min-w-44">
        {items.map((item, index) =>
          item.href ? (
            <DropdownMenuLinkItem
              key={`${index}-${item.label}`}
              render={renderLink(item.href, item.label, {})}
              closeOnClick
            >
              {item.label}
            </DropdownMenuLinkItem>
          ) : (
            <DropdownMenuItem key={`${index}-${item.label}`} disabled>
              {item.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
