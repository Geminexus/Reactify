import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { AnimatePresence, motion } from "motion/react";

import {
  ActionMenu,
  visibleActions,
  type ActionConfig,
} from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import { QueryState, type EmptyConfig } from "../../feedback/query-state/query-state";
import type { KitDensity } from "../../../foundations/vocabulary";
import { normalizeResponsive, type Responsive } from "../../../lib/breakpoints";
import { gridColumnsClass } from "../../../lib/grid-columns";
import type { DataStateInput } from "../../../lib/data-state";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit, type LinkRenderer } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { listItemPresence } from "../../../lib/presence";
import { resolveDataState } from "../../../lib/resolve-data-state";
import { cn } from "../../../lib/utils";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { ListItem } from "./list-item";

export type ListLayout = "simple" | "media" | "grid";

/**
 * Separação entre as linhas (formas `simple` e `media`; a grade separa por
 * cartão). `none`: espaço entre os itens, cada um arredondado. `line`: fio de
 * borda a borda. `inset`: fio recuado até o texto, depois da mídia.
 */
export type ListDivider = "none" | "line" | "inset";

/** Via de cor da placa da mídia. */
export type ListAccent = "progress" | "warning" | "success" | "danger";

/** Colunas da grade (`layout="grid"`) por breakpoint do contêiner. */
export type ListColumns = 1 | 2 | 3 | 4;

/** O que um item mostra; a tela converte o registro nisto no `render`. */
export interface ListItemContent {
  /** Chave estável do item. */
  id: string;
  title: string;
  /** Texto de apoio na linha de baixo, da coluna do título até a borda direita. */
  description?: string;
  /** Ícone, avatar ou miniatura (formas `media` e `grid`). */
  media?: ReactNode;
  /**
   * Tinge a placa da mídia com a via de um estado, para marcar um tipo de
   * registro (pedido, fatura…). É reforço: o ícone e o texto dizem o tipo;
   * a borda do item não muda.
   */
  accent?: ListAccent;
  /** Linha discreta com dados secundários (cliente, data, valor), sob a descrição. */
  details?: ReactNode;
  /**
   * Situação do registro: em geral um `Chip` (`variant="stamp"` na vitrine).
   * No contêiner largo fica ao lado das ações; abaixo de `sm` (640px de
   * contêiner), abaixo do texto.
   */
  status?: ReactNode;
  actions?: ReadonlyArray<ActionConfig>;
  /** Destino ao abrir o item; o título vira o link (o item todo é a área de clique). */
  href?: string;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado, como o link
   * (o item todo é a área de clique; Enter e Espaço no título abrem). Vence o
   * `onItemClick` da lista. Com `href` junto, vale o `href` (aviso em dev).
   */
  onClick?: () => void;
  /**
   * Item atual (o aberto ao lado, o escolhido): o fundo de destaque neutro
   * (`accent`), fio interno no raio do item, título no peso 600 e
   * `aria-current="true"` para o leitor de tela. Marcada (caixa de seleção,
   * várias, como na tabela) = `muted`; atual (`aria-current`, uma) =
   * `accent` + fio.
   */
  selected?: boolean;
  /**
   * Item indisponível: sem link nem clique, e o menu de ações fica inerte
   * (desabilitado, fora do Tab). A mídia, o título e o menu esmaecem; o
   * carimbo (`status`) e a `description` ficam com o contraste normal. Diga
   * o motivo na `description` (sem ela, aviso em dev).
   */
  disabled?: boolean;
}

export interface ListProps<R> extends KitCommonProps {
  /**
   * `simple`: linhas de texto. `media`: linhas com ícone, avatar ou
   * miniatura. `grid`: grade de cartões, com as colunas de `columns`.
   * Padrão: `simple`.
   *
   * Aceita valor por breakpoint (`{ base: "media", lg: "grid" }`), pela tela
   * ou pelo contêiner em volta (cartão, painel), não pela largura da própria
   * lista como as `columns`. Resolvido por JS, porque troca a mídia, a forma
   * dos itens e a densidade padrão: no servidor vale o da `base`, e a troca
   * acontece na hidratação.
   */
  layout?: Responsive<ListLayout>;
  /** Registros a listar, na ordem em que aparecem. */
  items: ReadonlyArray<R>;
  /** Converte um registro no conteúdo do item (título, mídia, carimbo, ações). */
  render: (item: R) => ListItemContent;
  /**
   * Estado da busca dos itens, parcial (`status`, `error`, `isFetching`,
   * `refetch`). Sem ela, a lista mostra os `items` (ou o vazio).
   */
  query?: Partial<Omit<DataStateInput<unknown>, "data">>;
  /**
   * Carregando: sem itens, o esqueleto; com itens, eles ficam e aparece a
   * marca “Atualizando”. O `status: "error"` da `query` vence.
   */
  loading?: boolean;
  /** Lista vazia: o que falta e a ação que resolve. Padrão: `{ title: messages.emptyTitle }`. */
  empty?: EmptyConfig;
  /** Nome acessível da lista ("Clientes", "Faturas do mês"). */
  label: string;
  /**
   * Abre o item na mesma tela (o título vira um botão esticado). Vale para o
   * item sem `href` nem `onClick` próprios, e nunca para o desabilitado.
   */
  onItemClick?: (item: R) => void;
  /**
   * Respiro vertical dos itens. Sem a prop nem padrão (`KitDefaults`), segue a
   * densidade da subárvore (`data-density` num ancestral, `data-kit-density` do
   * `<html>`); sem nenhuma, `comfortable` nas linhas e `default` na grade.
   * Aceita valor por breakpoint (`{ base: "compact", md: "default" }`),
   * resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /**
   * Colunas da grade (`layout="grid"`), pela largura da própria lista (o
   * contêiner), não da tela. Padrão: `{ base: 1, sm: 2, md: 3 }` (duas a
   * partir de 640px de contêiner, três a partir de 768px). Fora da grade é
   * ignorada, com aviso em dev. Aceita valor por breakpoint, sempre da largura
   * da lista, em qualquer escopo. `{ mobile: v }` é o aparelho: vale com a
   * tela abaixo do breakpoint de celular do provider (`max-md:`); fora dele, o
   * padrão em vigor pela largura da lista, com os degraus presos à tela
   * (`md:@kit-sm:`). Para trocar por `className`, use a mesma variante
   * (`max-md:grid-cols-2`, `md:@kit-sm:grid-cols-3`).
   */
  columns?: Responsive<ListColumns>;
  /** Separação entre as linhas; a grade a ignora. Padrão: `none`. */
  divider?: ListDivider;
  /**
   * Classes extras na lista (`ul`) e no esqueleto do carregamento. Para trocar
   * as colunas da grade, prefira `columns`.
   */
  className?: string;
  /**
   * Classes por parte (`listParts`): `item` (cada `li`, a linha ou o
   * cartão), `media` (a placa da mídia), `actions` (a casa do menu de
   * ações, na ponta) e `details` (a linha de dados secundários). A parte que não
   * aparece não recebe classe.
   */
  classNames?: ClassNames<ListPart>;
}

/** As partes da List que aceitam classe em `classNames`. */
export const listParts = ["item", "media", "actions", "details"] as const;
export type ListPart = (typeof listParts)[number];

/** Os atributos `data-*` estáveis da List (`StateAttribute`), em cada `item`. */
export const listStates = [
  { part: "item", attr: "data-selected", when: "O item atual (`selected`)." },
  { part: "item", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
] as const satisfies readonly StateAttribute<ListPart>[];

// As colunas da grade seguem a largura da própria lista (`gridColumnsClass`,
// variantes `@kit-md:`). Só CSS: sem salto na primeira pintura.
const defaultColumns: Responsive<ListColumns> = { base: 1, sm: 2, md: 3 };

/** As props da List que aceitam valor por breakpoint. */
export const listResponsiveProps = ["density", "columns", "layout"] as const;

// A densidade padrão dos itens: mais respiro nas linhas que na grade.
function layoutDensity(layout: ListLayout | undefined): KitDensity {
  return layout === "grid" ? "default" : "comfortable";
}

// Nas linhas sem densidade, o item lê `--density-row-padding-y` da subárvore:
// a lista a aponta para a dela, que segue o `data-density` do ancestral e o
// `data-kit-density` do `<html>` e, sem nenhum, vale a `comfortable`.
const listRowDensityClass = "[--density-row-padding-y:var(--density-list-row-padding-y)]";

// A grade separa por cartão; as linhas, pelo `divider`.
const gridClass = "grid w-full min-w-0 gap-3";
const rowsClass: Record<ListDivider, string> = {
  none: "flex w-full min-w-0 flex-col gap-1",
  // Fio só entre os itens, como entre as linhas da tabela: nada acima do
  // primeiro nem abaixo do último.
  line: "flex w-full min-w-0 flex-col divide-y divide-border",
  inset: "flex w-full min-w-0 flex-col",
};

// Placa da mídia: neutra por padrão; com `accent`, o fundo e a tinta da via
// do estado (o par passa AA nos dois temas, como no Chip).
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

// O foco do link ou do botão esticado do título aparece como contorno do item
// inteiro. Só o do título: um link dentro de `details` ou do conteúdo extra
// tem o próprio anel e não acende o item. Para dentro (`-inset`): as linhas se
// encostam, e o contorno afastado passaria por cima da vizinha.
const itemVariants = cva(
  "group/list-item relative min-w-0 has-[[data-slot=list-item-title]_a:focus-visible]:focus-outline-inset has-[[data-slot=list-item-title]_button:focus-visible]:focus-outline-inset",
  {
    variants: {
      layout: {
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
        layout: ["simple", "media"],
        selected: true,
        className: "bg-accent ring-1 ring-muted-foreground ring-inset",
      },
      { layout: "grid", selected: true, className: "border-muted-foreground bg-accent" },
      { layout: "grid", selected: false, className: "bg-card" },
      // Sem fio, cada linha é um item arredondado (raio de item de menu).
      { layout: ["simple", "media"], divider: "none", className: "rounded-sm" },
      // Fio recuado: começa onde começa o texto (padding, ou padding + mídia + vão).
      {
        layout: ["simple", "media"],
        divider: "inset",
        className:
          "before:absolute before:right-0 before:bottom-0 before:left-3 before:border-b before:border-border last:before:hidden data-media:before:left-16",
      },
      { interactive: true, selected: false, className: "hover:bg-muted/60" },
    ],
  },
);

// O `after` cobre o item: a área de clique é a linha toda, mas o único
// elemento focável é o link (ou o botão), e as ações (acima dele no z) seguem
// clicáveis.
const stretchedLink =
  "rounded-sm outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline";
// O botão herda a fonte e o alinhamento do título, sem o estilo de botão.
const stretchedButton = cn(stretchedLink, "cursor-pointer text-left");

/**
 * Lista de registros a partir de uma config por item: linhas simples, linhas
 * com mídia ou grade de cartões, sobre a mesma base, o `ListItem`. Carregando
 * (o `Skeleton` de lista), vazio e erro vêm do `QueryState`, com padrão: sem
 * `query` nem `empty`, a lista vazia mostra `messages.emptyTitle`, e
 * `loading` sem itens mostra o esqueleto. O link do título vem do
 * `KitProvider`.
 *
 * A busca, a ordem e a página ficam fora da lista: componha com o
 * `useCollection` (de `helpers`) e a `Pagination`.
 *
 * Tudo segue a largura da própria lista (o contêiner), não a da tela: as
 * colunas da grade (`columns`, padrão uma, duas a partir de 640px e três a
 * partir de 768px) e o carimbo, que desce para baixo do texto abaixo de
 * 640px. Partes (`listParts`): `item`, `media`, `actions` e `details`; a
 * lista (`ul`) segue no `className`. `density`, `columns`, `empty`,
 * `className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `List`). O conteúdo de cada item é um `ListItem`, que
 * segue a chave `ListItem`. `layout`, `density` e `columns` aceitam valor por
 * breakpoint (`listResponsiveProps`).
 *
 * @example
 * <List label="Clientes" items={customers} render={(c) => ({ id: c.id, title: c.name, href: `/clientes/${c.id}` })} />
 */
export function List<R>(allProps: ListProps<R>) {
  // A forma vem antes dos padrões: a densidade padrão depende dela.
  const layout =
    useResponsiveValue<ListLayout>(allProps.layout ?? "simple", {
      fallback: "simple",
      label: "List.layout",
    }) ?? "simple";
  const { linkRenderer: renderLink, messages, display } = useKit();
  const {
    items,
    render,
    query,
    loading,
    empty,
    label,
    onItemClick,
    density,
    columns = defaultColumns,
    divider = "none",
    className,
    classNames,
  } = useKitDefaults("List", allProps, {
    density: layoutDensity(layout),
    columns: defaultColumns,
  });
  // O `{ mobile: v }` sai daqui já resolvido com o padrão da forma: o item
  // sozinho voltaria, acima do celular, à densidade da subárvore. Sem
  // densidade (nem prop nem `KitDefaults`), o item segue a da subárvore:
  // nas linhas, pela variável da `List` (`comfortable` sem densidade no
  // `<html>` nem num ancestral); na grade, pela linha comum (`default`).
  const itemDensity =
    density === undefined
      ? undefined
      : normalizeResponsive(
          density,
          display.mobileBreakpoint,
          layoutDensity(layout),
          "List.density",
        );
  // Só a prop da instância: um padrão do `KitDefaults` vale para as grades do app.
  // Com `layout` por breakpoint, basta a grade valer em algum deles.
  const gridSomewhere =
    typeof allProps.layout === "object"
      ? Object.values(allProps.layout).includes("grid")
      : layout === "grid";
  if (allProps.columns !== undefined && !gridSomewhere) {
    warnOnce(
      `List: \`columns\` só vale com \`layout="grid"\`; com \`layout="${layout}"\` ela é ignorada. Use \`layout="grid"\` ou tire \`columns\`.`,
    );
  }
  const listClass =
    layout === "grid"
      ? cn(
          gridClass,
          gridColumnsClass(columns, defaultColumns, display.mobileBreakpoint, "List.columns"),
        )
      : cn(rowsClass[divider], density === undefined && listRowDensityClass);
  return (
    // O contêiner das colunas e do carimbo; o `className` continua no `ul`.
    <div className="@container w-full min-w-0">
      <QueryState
        query={resolveDataState({
          query,
          loading,
          data: items,
          hasData: items.length > 0,
        })}
        isEmpty={() => items.length === 0}
        empty={empty ?? { title: messages.emptyTitle }}
        skeleton={{
          preset: "list",
          rows: layout === "grid" ? 6 : 4,
          avatar: layout !== "simple",
          className,
        }}
      >
        {() => (
          <ul aria-label={label} className={cn(listClass, className)}>
            {/* Item novo entra e item removido sai; a primeira renderização não anima. */}
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const content = render(item);
                return (
                  <ListRow
                    key={content.id}
                    content={content}
                    onOpen={content.onClick ?? (onItemClick && (() => onItemClick(item)))}
                    layout={layout}
                    divider={divider}
                    density={itemDensity}
                    renderLink={renderLink}
                    messages={messages}
                    classNames={classNames}
                  />
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </QueryState>
    </div>
  );
}

function ListRow({
  content,
  onOpen,
  layout,
  divider,
  density,
  renderLink,
  messages,
  classNames,
}: {
  content: ListItemContent;
  onOpen: (() => void) | undefined;
  layout: ListLayout;
  divider: ListDivider;
  density: Responsive<KitDensity> | undefined;
  renderLink: LinkRenderer;
  messages: KitMessages;
  classNames?: ClassNames<ListPart>;
}) {
  const { title, description, media, accent, details, status, actions, href, selected, disabled } =
    content;
  const { icons } = useKit();
  if (href !== undefined && content.onClick !== undefined) {
    warnOnce(
      "List: item com `href` e `onClick` juntos; vale o `href`. Use um só: `href` para ir a outra página, `onClick` para abrir algo na mesma tela.",
    );
  }
  if (disabled && !description) {
    warnOnce(
      "List: item com `disabled` sem `description`; diga o motivo na `description` (ex.: “Indisponível: sem estoque”), que fica legível e é lida pelo leitor de tela.",
    );
  }
  // Desabilitado não navega nem abre: o título fica só texto.
  const link = disabled ? undefined : href;
  const open = disabled || link !== undefined ? undefined : onOpen;
  const titleNode = <span className="[overflow-wrap:anywhere]">{title}</span>;
  const titleContent =
    link !== undefined ? (
      renderLink(link, titleNode, { className: stretchedLink })
    ) : open ? (
      <button type="button" className={stretchedButton} onClick={open}>
        {titleNode}
      </button>
    ) : (
      titleNode
    );
  const mediaBox = layout !== "simple" && media !== undefined && (
    <div className={cn(mediaVariants({ accent: accent ?? "none" }), classNames?.media)}>
      {media}
    </div>
  );
  const hasActions = actions !== undefined && visibleActions(actions).length > 0;
  // O menu fica acima do link esticado, para seguir clicável. No item
  // desabilitado ele é só o botão desabilitado (não abre, fora do Tab); o
  // `ListItem` ainda o deixa inerte e esmaecido.
  const menu = hasActions && (
    <div className={cn("relative z-10 flex shrink-0 items-center gap-1", classNames?.actions)}>
      {disabled ? (
        <Button
          variant="text"
          color="neutral"
          size="icon"
          disabled
          aria-label={messages.actionsOf(title)}
        >
          {icons.more}
        </Button>
      ) : (
        <ActionMenu actions={actions} label={messages.actionsOf(title)} />
      )}
    </div>
  );

  return (
    <motion.li
      {...listItemPresence()}
      aria-current={selected ? "true" : undefined}
      data-media={mediaBox ? "" : undefined}
      data-selected={selected || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        itemVariants({
          layout,
          divider,
          interactive: link !== undefined || open !== undefined,
          selected: Boolean(selected),
        }),
        classNames?.item,
      )}
    >
      <ListItem
        // Só com carimbo, abaixo de `sm` a ponta fica vazia (o carimbo desceu): some
        // com ela, para o título não perder a margem da ponta.
        className={
          status && !hasActions ? "@max-kit-sm:[&>[data-slot=list-item-end]]:hidden" : undefined
        }
        // O carimbo vai no `meta` da ponta, que não esmaece no desabilitado
        // (é informação, não controle). Abaixo de `sm` (640px de contêiner) ele
        // desce para baixo do texto, e a linha fica para o título.
        classNames={{ meta: "@max-kit-sm:hidden" }}
        density={density}
        media={mediaBox || undefined}
        title={titleContent}
        description={description}
        meta={status}
        actions={menu || undefined}
        selected={selected}
        disabled={disabled}
      >
        {details && (
          <div
            className={cn(
              "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-meta text-muted-foreground",
              classNames?.details,
            )}
          >
            {details}
          </div>
        )}
        {status && <div className="mt-1 w-fit @kit-sm:hidden">{status}</div>}
      </ListItem>
    </motion.li>
  );
}
