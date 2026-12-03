import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { AnimatePresence, motion } from "motion/react";

import { ActionMenu, type ActionConfig } from "../../actions/action-menu/action-menu";
import { StatusBadge, type StatusBadgeProps } from "../status-badge/status-badge";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import { QueryState, type EmptyConfig } from "../../feedback/query-state/query-state";
import type { DataState } from "../../../lib/data-state";
import { useKit, type LinkRenderer } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { listItemPresence } from "../../../lib/presence";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { ListItem } from "./list-item";

export type ListVariant = "simple" | "media" | "grid";

/**
 * Separação entre as linhas (variantes `simple` e `media`; a grade separa por
 * cartão). `none`: espaço entre os itens, cada um arredondado. `line`: fio de
 * borda a borda. `inset`: fio recuado até o texto, depois da mídia.
 */
export type ListDivider = "none" | "line" | "inset";

/** Via de cor da placa da mídia. */
export type ListAccent = "progress" | "warning" | "success" | "danger";

/** O que um item mostra; a tela converte o registro nisto no `render`. */
export interface ListItemContent {
  /** Chave estável do item. */
  id: string;
  title: string;
  description?: string;
  /** Ícone, avatar ou miniatura (variantes `media` e `grid`). */
  media?: ReactNode;
  /**
   * Tinge a placa da mídia com a via de um estado, para marcar um tipo de
   * registro (pedido, fatura…). É reforço: o ícone e o texto dizem o tipo;
   * a borda do item não muda.
   */
  accent?: ListAccent;
  /** Linha discreta com dados secundários (cliente, data, valor). */
  meta?: ReactNode;
  /**
   * Situação do registro, como `StatusBadge`. Nas listas da vitrine entra
   * como carimbo (`stamp: true`); sem `stamp` é o selo simples, para um
   * atributo discreto.
   */
  status?: Pick<StatusBadgeProps, "status" | "statuses" | "stamp">;
  actions?: ReadonlyArray<ActionConfig>;
  /** Destino ao abrir o item; o título vira o link (o item todo é a área de clique). */
  href?: string;
  /**
   * Item atual (o aberto ao lado, o escolhido): o fundo de destaque neutro
   * (`accent`), fio interno no raio do item, título no peso 600 e
   * `aria-current="true"` para o leitor de tela. Marcada (caixa de seleção,
   * várias, como na tabela) = `muted`; atual (`aria-current`, uma) =
   * `accent` + fio.
   */
  selected?: boolean;
}

export interface ListProps<R> {
  /**
   * `simple`: linhas de texto. `media`: linhas com ícone, avatar ou
   * miniatura. `grid`: grade de cartões (uma coluna, duas a partir de 640px e
   * três a partir de 1280px).
   */
  variant: ListVariant;
  /** Registros a listar, na ordem em que aparecem. */
  items: ReadonlyArray<R>;
  /** Converte um registro no conteúdo do item (título, mídia, carimbo, ações). */
  render: (item: R) => ListItemContent;
  /** Estado da busca dos itens (carregando, erro, atualizando). */
  query: Omit<DataState<unknown>, "data">;
  /** Lista vazia: o que falta e a ação que resolve. */
  empty: EmptyConfig;
  /** Nome acessível da lista ("Clientes", "Faturas do mês"). */
  label: string;
  /** Separação entre as linhas; a grade a ignora. Padrão: `none`. */
  divider?: ListDivider;
  /**
   * Classes extras na lista (e no esqueleto do carregamento). As colunas da
   * grade do kit são responsivas (`sm:grid-cols-2`, `xl:grid-cols-3`): para
   * trocá-las, use o mesmo prefixo, porque o merge só resolve o conflito
   * dentro da mesma variante.
   */
  className?: string;
  /**
   * Classes por parte (`listParts`): `item` (cada `li`, a linha ou o
   * cartão), `media` (a placa da mídia), `actions` (a ponta com o carimbo e
   * o menu) e `meta` (a linha de dados secundários). A parte que não aparece
   * não recebe classe.
   */
  classNames?: ClassNames<ListPart>;
}

/** As partes da List que aceitam classe em `classNames`. */
export const listParts = ["item", "media", "actions", "meta"] as const;
export type ListPart = (typeof listParts)[number];

// A grade separa por cartão; as linhas, pelo `divider`.
const gridClass = "grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3";
const rowsClass: Record<ListDivider, string> = {
  none: "flex w-full min-w-0 flex-col gap-1",
  // Fio só entre os itens, como entre as linhas da tabela: nada acima do
  // primeiro nem abaixo do último.
  line: "flex w-full min-w-0 flex-col divide-y divide-border",
  inset: "flex w-full min-w-0 flex-col",
};

// Placa da mídia: neutra por padrão; com `accent`, o fundo e a tinta da via
// do estado (o par passa AA nos dois temas, como no StatusBadge).
const mediaVariants = cva(
  "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md [&_svg]:size-5",
  {
    variants: {
      accent: {
        none: "border border-border bg-muted text-foreground",
        progress: "bg-state-progress text-state-progress-foreground",
        warning: "bg-state-warning text-state-warning-foreground",
        success: "bg-state-success text-state-success-foreground",
        danger: "bg-state-danger text-state-danger-foreground",
      },
    },
  },
);

// O foco do link esticado do título aparece como contorno do item inteiro. Só
// o link do título: um link dentro de `meta` ou do conteúdo extra tem o
// próprio anel e não acende o item. Para dentro (`-inset`): as linhas se
// encostam, e o contorno afastado passaria por cima da vizinha.
const itemVariants = cva(
  "group/list-item relative min-w-0 has-[[data-slot=list-item-title]_a:focus-visible]:focus-outline-inset",
  {
    variants: {
      variant: {
        simple: "px-3",
        media: "px-3",
        grid: "rounded-xl border border-border px-4 py-2 shadow-xs",
      },
      divider: { none: "", line: "", inset: "" },
      interactive: {
        true: "transition-colors duration-(--duration-fast)",
        false: "",
      },
      selected: { true: "", false: "" },
    },
    compoundVariants: [
      // Escolhido (atual, `aria-current`, um só): o destaque neutro (`accent`;
      // a linha marcada da tabela, várias, usa `muted`), na linha e no cartão,
      // com um fio interno no raio do item: a escolha não depende só do fundo
      // nem do peso do título. A primária fica para a ação principal. No
      // cartão, o fio é a própria borda, que escurece.
      {
        variant: ["simple", "media"],
        selected: true,
        className: "bg-accent ring-1 ring-muted-foreground ring-inset",
      },
      { variant: "grid", selected: true, className: "border-muted-foreground bg-accent" },
      { variant: "grid", selected: false, className: "bg-card" },
      // Sem fio, cada linha é um item arredondado (raio de item de menu).
      { variant: ["simple", "media"], divider: "none", className: "rounded-sm" },
      // Fio recuado: começa onde começa o texto (padding, ou padding + mídia + vão).
      {
        variant: ["simple", "media"],
        divider: "inset",
        className:
          "before:absolute before:right-0 before:bottom-0 before:left-3 before:border-b before:border-border last:before:hidden data-media:before:left-16",
      },
      { interactive: true, selected: false, className: "hover:bg-muted/60" },
    ],
  },
);

// O `after` cobre o item: a área de clique é a linha toda, mas o único
// elemento focável é o link, e as ações (acima dele no z) seguem clicáveis.
const stretchedLink =
  "rounded-sm outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline";

/**
 * Lista de registros a partir de uma config por item: linhas simples, linhas
 * com mídia ou grade de cartões, sobre a mesma base, o `ListItem`. Carregando
 * (o `Skeleton` de lista), vazio e erro vêm do `QueryState`; o link do título
 * vem do `KitProvider`.
 *
 * Partes (`listParts`): `item`, `media`, `actions` e `meta`; a lista (`ul`)
 * segue no `className`. Na grade, as colunas mudam em `sm` (640px) e `xl`
 * (1280px) da tela; abaixo de `sm`, o carimbo desce para baixo do texto.
 * `className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `List`) e somam às da instância. O conteúdo de cada
 * item é um `ListItem`, que segue a chave `ListItem`.
 */
export function List<R>(allProps: ListProps<R>) {
  const {
    variant,
    items,
    render,
    query,
    empty,
    label,
    divider = "none",
    className,
    classNames,
  } = useKitDefaults("List", allProps);
  const { linkRenderer: renderLink, messages } = useKit();
  return (
    <QueryState
      query={{
        ...query,
        // Erro sem nada carregado mostra o erro; com itens, eles ficam e o aviso aparece em cima.
        data: query.status === "error" && items.length === 0 ? undefined : items,
      }}
      isEmpty={() => items.length === 0}
      empty={empty}
      skeleton={
        <Skeleton
          preset="list"
          rows={variant === "grid" ? 6 : 4}
          avatar={variant !== "simple"}
          className={className}
        />
      }
    >
      {() => (
        <ul
          aria-label={label}
          className={cn(variant === "grid" ? gridClass : rowsClass[divider], className)}
        >
          {/* Item novo entra e item removido sai; a primeira renderização não anima. */}
          <AnimatePresence initial={false}>
            {items.map(render).map((content) => (
              <ListRow
                key={content.id}
                content={content}
                variant={variant}
                divider={divider}
                renderLink={renderLink}
                messages={messages}
                classNames={classNames}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </QueryState>
  );
}

function ListRow({
  content,
  variant,
  divider,
  renderLink,
  messages,
  classNames,
}: {
  content: ListItemContent;
  variant: ListVariant;
  divider: ListDivider;
  renderLink: LinkRenderer;
  messages: KitMessages;
  classNames?: ClassNames<ListPart>;
}) {
  const { title, description, media, accent, meta, status, actions, href, selected } = content;
  const titleNode = <span className="[overflow-wrap:anywhere]">{title}</span>;
  const mediaBox = variant !== "simple" && media !== undefined && (
    <div className={cn(mediaVariants({ accent: accent ?? "none" }), classNames?.media)}>
      {media}
    </div>
  );
  const hasActions = actions !== undefined && actions.length > 0;
  // Carimbo e ações ficam acima do link esticado, para seguirem clicáveis.
  const trailing = (status || hasActions) && (
    <div className={cn("relative z-10 flex shrink-0 items-center gap-1", classNames?.actions)}>
      {/* Abaixo de `sm` (640px) o carimbo desce para baixo do texto, e a linha
          fica para o título. */}
      {status && <StatusBadge {...status} className="max-sm:hidden" />}
      {hasActions && <ActionMenu actions={actions} label={messages.actionsOf(title)} />}
    </div>
  );

  return (
    <motion.li
      {...listItemPresence()}
      aria-current={selected ? "true" : undefined}
      data-media={mediaBox ? "" : undefined}
      className={cn(
        itemVariants({
          variant,
          divider,
          interactive: href !== undefined,
          selected: Boolean(selected),
        }),
        classNames?.item,
      )}
    >
      <ListItem
        // Só com carimbo, abaixo de `sm` a ponta fica vazia (o carimbo desceu): some
        // com ela, para o texto não perder o vão do `gap`.
        className={
          status && !hasActions ? "max-sm:[&>[data-slot=list-item-actions]]:hidden" : undefined
        }
        density={variant === "grid" ? "default" : "comfortable"}
        media={mediaBox || undefined}
        title={href ? renderLink(href, titleNode, { className: stretchedLink }) : titleNode}
        description={description}
        actions={trailing || undefined}
        selected={selected}
      >
        {meta && (
          <div
            className={cn(
              "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-meta text-muted-foreground",
              classNames?.meta,
            )}
          >
            {meta}
          </div>
        )}
        {status && <StatusBadge {...status} className="mt-1 w-fit sm:hidden" />}
      </ListItem>
    </motion.li>
  );
}
