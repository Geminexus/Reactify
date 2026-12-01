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

export type ListVariant = "simple" | "media" | "grid";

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
   * registro (agente, automação…). É reforço: o ícone e o texto dizem o tipo;
   * a borda do item não muda.
   */
  accent?: ListAccent;
  /** Linha discreta com dados secundários (agente, data, custo). */
  meta?: ReactNode;
  status?: Pick<StatusBadgeProps, "tone" | "label" | "stamp">;
  actions?: ReadonlyArray<ActionConfig>;
  /** Destino ao abrir o item; o título vira o link (o item todo é a área de clique). */
  href?: string;
}

export interface ListProps<R> {
  variant: ListVariant;
  items: ReadonlyArray<R>;
  render: (item: R) => ListItemContent;
  /** Estado da busca dos itens (carregando, erro, atualizando). */
  query: Omit<DataState<unknown>, "data">;
  empty: EmptyConfig;
  /** Nome acessível da lista ("Agentes", "Arquivos da execução"). */
  label: string;
}

const listVariants = cva("w-full min-w-0", {
  variants: {
    variant: {
      // Linhas separadas por pauta fina, como um talão.
      simple: "flex flex-col divide-y divide-border border-y border-border",
      media: "flex flex-col divide-y divide-border border-y border-border",
      grid: "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3",
    },
  },
});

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

const itemVariants = cva(
  "group/list-item relative flex min-w-0 gap-3 has-[[data-slot=list-link]:focus-visible]:outline-2 has-[[data-slot=list-link]:focus-visible]:outline-ring",
  {
    variants: {
      variant: {
        simple: "items-center px-1 py-3",
        media: "items-center px-1 py-3",
        grid: "flex-col rounded-xl border border-border bg-card p-4 shadow-xs",
      },
      interactive: {
        true: "transition-colors duration-(--duration-fast) hover:bg-muted/60",
        false: "",
      },
    },
  },
);

// O `after` cobre o item: a área de clique é a linha toda, mas o único
// elemento focável é o link, e as ações (acima dele no z) seguem clicáveis.
const stretchedLink =
  "outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline";

/**
 * Lista de registros a partir de uma config por item: linhas simples, linhas
 * com mídia ou grade de cartões, sobre a mesma base. Carregando, vazio e erro
 * vêm do `QueryState`; o link do título vem do `KitProvider`.
 */
export function List<R>({ variant, items, render, query, empty, label }: ListProps<R>) {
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
      skeleton={<ListSkeleton variant={variant} label={messages.loading} />}
    >
      {() => (
        <ul aria-label={label} className={listVariants({ variant })}>
          {/* Item novo entra e item removido sai; a primeira renderização não anima. */}
          <AnimatePresence initial={false}>
            {items.map(render).map((content) => (
              <ListItem
                key={content.id}
                content={content}
                variant={variant}
                renderLink={renderLink}
                messages={messages}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </QueryState>
  );
}

function ListItem({
  content,
  variant,
  renderLink,
  messages,
}: {
  content: ListItemContent;
  variant: ListVariant;
  renderLink: LinkRenderer;
  messages: KitMessages;
}) {
  const { title, description, media, accent, meta, status, actions, href } = content;
  const titleNode = <span className="[overflow-wrap:anywhere]">{title}</span>;
  const titleText = (
    <p className="min-w-0 text-ui text-foreground">
      {href
        ? renderLink(href, titleNode, { className: cn(stretchedLink, "rounded-sm") })
        : titleNode}
    </p>
  );
  const mediaBox = variant !== "simple" && media !== undefined && (
    <div className={mediaVariants({ accent: accent ?? "none" })}>{media}</div>
  );
  const hasActions = actions !== undefined && actions.length > 0;
  // Selo e ações ficam acima do link esticado, para seguirem clicáveis.
  const rowVariant = variant !== "grid";
  const trailing = (status || hasActions) && (
    <div className="relative z-10 flex shrink-0 items-center gap-1">
      {/* Na linha, abaixo de `sm` o selo desce para baixo do texto (ver `details`). */}
      {status && <StatusBadge {...status} className={cn(rowVariant && "max-sm:hidden")} />}
      {hasActions && <ActionMenu actions={actions} label={messages.actionsOf(title)} />}
    </div>
  );
  const details = (
    <>
      {description && (
        <p className="text-meta [overflow-wrap:anywhere] text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {meta && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-meta text-muted-foreground tabular-nums">
          {meta}
        </div>
      )}
      {rowVariant && status && <StatusBadge {...status} className="mt-1 w-fit sm:hidden" />}
    </>
  );

  if (variant === "grid") {
    // Cartão: mídia (ou título) e selo/ações na linha de cima; o texto abaixo.
    return (
      <motion.li
        {...listItemPresence()}
        className={itemVariants({ variant, interactive: href !== undefined })}
      >
        <div className="flex min-w-0 items-start justify-between gap-2">
          {mediaBox || titleText}
          {trailing}
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          {mediaBox && titleText}
          {details}
        </div>
      </motion.li>
    );
  }

  return (
    <motion.li
      {...listItemPresence()}
      className={itemVariants({ variant, interactive: href !== undefined })}
    >
      {mediaBox}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {titleText}
        {details}
      </div>
      {trailing}
    </motion.li>
  );
}

function ListSkeleton({ variant, label }: { variant: ListVariant; label: string }) {
  return (
    <div role="status" aria-label={label} className={listVariants({ variant })}>
      {Array.from({ length: variant === "grid" ? 6 : 4 }, (_, index) => (
        <div key={index} className={itemVariants({ variant, interactive: false })}>
          {variant !== "simple" && <Skeleton className="size-10 shrink-0 rounded-md" />}
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
