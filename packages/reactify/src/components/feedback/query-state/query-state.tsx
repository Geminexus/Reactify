import {
  cloneElement,
  isValidElement,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";

import type { EmptyAction, EmptyFrame, EmptyStateProps } from "../empty-state/empty-state";
import { EmptyStateView } from "../empty-state/empty-state-view";
import { Skeleton, type SkeletonProps } from "../skeleton/skeleton";
import { LoadingRegion } from "../skeleton/loading-region";
import type { DataStateInput } from "../../../lib/data-state";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import type { DistributiveOmit } from "../../../lib/distributive-omit";
import { useAnnounceWhenSlow } from "../../../lib/announcer";
import { warnOnce } from "../../../lib/dev-warning";
import type { ErrorKind } from "../../../lib/error-detail";
import {
  errorActionLook,
  RefreshingMark,
  resolveErrorView,
  StaleErrorAlert,
} from "./query-state-parts";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useHideFromDefaults } from "../../../lib/kit-defaults-context";
import type { KitMessages } from "../../../lib/messages/types";
import { cn } from "../../../lib/utils";
import type { HeadingLevel } from "../../../foundations/vocabulary";

// A ação e a moldura do vazio moram no `EmptyState`; seguem saindo daqui para
// quem as importava pelo subcaminho do QueryState.
export type { EmptyAction, EmptyFrame } from "../empty-state/empty-state";

/**
 * O que um estado vazio mostra: o que falta, por quê, e a ação que resolve.
 * São as props de conteúdo do `EmptyState`: `title` e `description` aceitam nó.
 */
/**
 * O vazio de uma busca (`QueryState`, `List`, `DataTable`): o que falta, por
 * quê, a ação e a forma (`layout: "inline"` para uma linha apagada no lugar
 * do quadro).
 */
export type EmptyConfig = Pick<
  EmptyStateProps,
  "icon" | "title" | "description" | "action" | "layout"
>;

/**
 * O que o erro mostra, por cima do padrão do tipo da falha (`ErrorKind`). Cada
 * campo `undefined` (ou de fora) segue o padrão; `null` tira a parte.
 */
export interface ErrorStateConfig {
  /** Título; padrão, o do tipo ("Sem conexão", "Não foi possível carregar"). `null` tira. */
  title?: ReactNode;
  /** Por quê e o que fazer; vence o `detail` do servidor e a dica do tipo. `null` tira. */
  hint?: ReactNode;
  /** Ícone; padrão, o do tipo (dos `icons` do `KitProvider`). `null` tira. */
  icon?: ReactNode;
  /**
   * Troca o "Tentar de novo" (uma `ActionConfig` sem `id`); `null` tira a ação,
   * e a de `show: false` conta como ausente (o "Tentar de novo" volta).
   */
  action?: EmptyAction | null;
}

/**
 * A falha já lida, para o `error` em função decidir por tipo. A função devolve
 * um `ErrorStateConfig`: `undefined` num campo fica no padrão do tipo, `null`
 * tira a parte (`{ title: null }` some com o título, `{ action: null }` com a
 * ação), e uma `action` de `show: false` devolve o "Tentar de novo".
 */
export interface ErrorInfo {
  /** O tipo da falha (`errorKind`). */
  kind: ErrorKind;
  /** O erro da `query`, como veio. */
  error: unknown;
  /** O status HTTP (`errorStatus`), quando o erro o tem. */
  status?: number;
  /** O detalhe do servidor (`errorDetail`), quando o erro o tem. */
  detail?: string;
}

/**
 * Esqueleto em objeto: os props de um preset do `Skeleton` (`{ preset: "list",
 * rows: 4 }`). Sem `classNames`, `loading` e `children`: quem decide o
 * carregando é a `query`. O `className` soma ao do `QueryState`.
 */
export type SkeletonPreset = DistributiveOmit<
  Extract<SkeletonProps, { preset: string }>,
  "classNames" | "loading" | "children"
>;

/**
 * Conteúdo de cada estado, por slot. `loading` troca o esqueleto (o
 * `renderDefault` dele é o esqueleto já resolvido de `skeleton`); `empty`, o
 * vazio (com `filtered`, a `config` já é a do vazio de busca); `error`, o erro
 * sem dado em tela (com dado, o aviso e o conteúdo ficam), com o tipo da falha em `kind`; `forbidden`, o 403 (vence o `error`).
 */
export type QueryStateSlots = Slots<{
  loading: Record<string, never>;
  empty: { config: EmptyConfig; filtered: boolean };
  error: { error: unknown; detail?: string; refetch?: () => unknown; kind: ErrorKind };
  forbidden: { error: unknown };
}>;

/**
 * As props do QueryState. As nativas de `div` (`id`, `data-*`, eventos, `ref`)
 * vão à raiz do estado em tela, como o `className`; num estado desenhado por
 * slot, a um invólucro sem caixa (`display: contents`) em volta do slot. Com
 * `skeleton` de preset, a raiz do carregando é o próprio `Skeleton`.
 */
export interface QueryStateProps<T>
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /**
   * Estado da busca (`DataStateInput`): o resultado do TanStack Query serve
   * direto. Só `status` é obrigatório; sem `refetch`, o erro não oferece
   * "Tentar de novo".
   */
  query: DataStateInput<T>;
  /** Diz se o dado, já carregado, conta como vazio. Padrão: lista vazia, `null` ou `undefined`. */
  isEmpty?: (data: T) => boolean;
  /** O que o vazio mostra. Padrão: o `emptyTitle` das mensagens. */
  empty?: EmptyConfig | undefined;
  /**
   * Há busca ou filtro em vigor: o vazio passa a dizer que nada foi encontrado
   * (o `emptyFiltered`), e não que a coleção está vazia (o `empty`). Padrão:
   * `false`.
   */
  filtered?: boolean;
  /**
   * O que o vazio mostra com `filtered`. Padrão: o `filteredEmptyTitle` e o
   * `filteredEmptyDescription` das mensagens.
   */
  emptyFiltered?: EmptyConfig | undefined;
  /**
   * Limpa a busca e os filtros do app. Com ela, o vazio de `filtered` oferece
   * "Limpar filtros" (no lugar da ação do `emptyFiltered`, como na
   * `DataTable`).
   */
  onClearFilters?: () => void;
  /**
   * Como a nova busca aparece com o dado em tela (`isFetching`): `mark`, a
   * marca "Atualizando" no canto; `fade`, o conteúdo esmaece até a resposta
   * chegar, sem marca (filtro e busca que trocam a lista inteira); `none`,
   * nada (o app mostra por conta própria). O anúncio ao leitor de tela sai
   * nos três. Padrão: `"mark"`.
   */
  refreshing?: "mark" | "fade" | "none";
  /**
   * O que o erro mostra, por cima do padrão do tipo da falha (título, dica,
   * ícone e ação por `ErrorKind`). Objeto vale para todo erro; função decide
   * por tipo e devolve `undefined` para ficar no padrão:
   * `error={({ kind }) => kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined}`.
   */
  error?: ErrorStateConfig | ((info: ErrorInfo) => ErrorStateConfig | undefined);
  /**
   * Texto do erro genérico (rede, servidor e desconhecido); sem ele, o
   * `loadError` das mensagens do kit.
   * @deprecated Use `error.title`. Continua valendo até a 1.0.
   */
  errorMessage?: string;
  /** Moldura do vazio e do erro (`EmptyFrame`; ver `EmptyState.frame`). */
  frame?: EmptyFrame;
  /** Nível do título do vazio e do erro (`h1`…`h6`); sem ele, o título é um `div`. */
  headingLevel?: HeadingLevel;
  /**
   * Esqueleto: um nó (fica numa região "Carregando") ou o objeto de um preset
   * (`{ preset: "list" }`), que já anuncia. O nó `<Skeleton preset>` também
   * já anuncia e entra sem a região de fora. Sem ele (`undefined`), um bloco
   * genérico; `null` ou `false`, nenhum esqueleto (nada é desenhado).
   */
  skeleton?: ReactNode | SkeletonPreset;
  /** Conteúdo de cada estado (`QueryStateSlots`). */
  slots?: QueryStateSlots;
  /** Desenha o conteúdo com o dado carregado (e não vazio). */
  children: (data: T) => ReactNode;
  /**
   * Classes extras na raiz do estado que está em tela (o vazio, o erro, o
   * esqueleto ou o envoltório do conteúdo): layout, como margem e posição na
   * grade. Estilo só do quadro vai em `classNames.state`; só do conteúdo, em
   * `classNames.content`.
   */
  className?: string;
  /**
   * Classes por parte (`queryStateParts`): `state` é o quadro do vazio, do
   * erro e do sem acesso (o aviso, no erro com o dado antigo em tela);
   * `content`, o envoltório do conteúdo carregado; `icon`, `title`,
   * `description` e `action`, as partes do quadro (no aviso, `description` é
   * a dica e `action` o botão). `refreshing` é a marca "Atualizando" sobre o
   * conteúdo, durante uma nova busca.
   */
  classNames?: ClassNames<QueryStatePart>;
}

/** As partes do QueryState que aceitam classe em `classNames`. */
export const queryStateParts = [
  "state",
  "content",
  "refreshing",
  "icon",
  "title",
  "description",
  "action",
] as const;
export type QueryStatePart = (typeof queryStateParts)[number];

/** Os `data-*` de estado do QueryState. */
export const queryStateStates = [
  {
    part: "root",
    attr: "data-status",
    values: ["pending", "error", "forbidden", "empty", "success"],
    when: "O estado em tela: carregando, erro, sem acesso (403), vazio ou o conteúdo. Com `skeleton` de preset, o carregando é o `Skeleton` (com o `data-preset` dele), sem este atributo.",
  },
  {
    part: "root",
    attr: "data-fetching",
    when: "Nova busca em andamento com o conteúdo em tela (`isFetching`).",
  },
  {
    part: "root",
    attr: "data-refreshing",
    values: ["mark", "fade", "none"],
    when: "Como a nova busca aparece (`refreshing`), no envoltório do conteúdo, junto do `data-fetching`.",
  },
  {
    part: "root",
    attr: "data-filtered",
    when: "O vazio é o de busca ou filtro sem resultado (`filtered`), na raiz do vazio.",
  },
  {
    part: "root",
    attr: "data-placeholder",
    when: "O conteúdo em tela é o dado de antes, à espera do novo (`isPlaceholderData`).",
  },
  {
    part: "root",
    attr: "data-error-kind",
    values: ["offline", "network", "server", "unauthorized", "forbidden", "notFound", "unknown"],
    when: "O tipo da falha (`errorKind`), na raiz do erro e do sem acesso: o quadro, o invólucro do erro com o dado antigo em tela e o do estado desenhado por slot.",
  },
  {
    part: "state",
    attr: "data-frame",
    values: ["none", "solid", "dashed"],
    when: "A moldura em vigor do quadro do vazio e do erro (ver `EmptyState.frame`). Não sai no erro com o dado antigo em tela (o aviso não é quadro) nem no invólucro do estado desenhado por slot.",
  },
  {
    part: "state",
    attr: "data-layout",
    values: ["block", "inline"],
    when: "A forma do vazio e do erro (`EmptyConfig.layout`; ver `EmptyState.layout`).",
  },
] as const satisfies readonly StateAttribute<QueryStatePart>[];

type QueryStateStatus = (typeof queryStateStates)[0]["values"][number];
type RootProps = Omit<ComponentPropsWithRef<"div">, "children" | "className">;

// Objeto de preset x nó: um array de nós também é `object`, e um elemento
// também; só o objeto simples com `preset` é preset.
function isSkeletonPreset(skeleton: unknown): skeleton is SkeletonPreset {
  return (
    typeof skeleton === "object" &&
    skeleton !== null &&
    !Array.isArray(skeleton) &&
    !isValidElement(skeleton) &&
    "preset" in skeleton
  );
}

/** O nó é o `<Skeleton preset>` do kit, que já traz a região que anuncia. */
function isPresetElement(
  skeleton: ReactNode,
): skeleton is ReactElement<SkeletonProps & { className?: string }> {
  return (
    isValidElement<SkeletonProps>(skeleton) &&
    skeleton.type === Skeleton &&
    skeleton.props.preset !== undefined
  );
}

// O vazio de busca ou filtro: o da tela ou o do kit; com `onClearFilters`,
// sempre oferece "Limpar filtros", como a `DataTable`.
function filteredEmptyConfig(
  config: EmptyConfig | undefined,
  messages: KitMessages,
  icon: ReactNode,
  clear: (() => void) | undefined,
): EmptyConfig {
  const base = config ?? {
    title: messages.filteredEmptyTitle,
    description: messages.filteredEmptyDescription,
  };
  if (clear === undefined) return base;
  return { ...base, action: { label: messages.clearFilters, icon, onSelect: clear } };
}

function defaultIsEmpty(data: unknown): boolean {
  return data === null || data === undefined || (Array.isArray(data) && data.length === 0);
}

function DefaultSkeleton({ className, ...props }: RootProps & { className?: string }) {
  return (
    <LoadingRegion {...props} className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </LoadingRegion>
  );
}

// O estado desenhado por slot fica sempre num invólucro com o `data-status`, a
// classe do `hide` e as props nativas; `contents` não cria caixa, então o
// layout não muda.
function withSlotRoot(
  slot: unknown,
  hidden: string,
  native: RootProps,
  status: QueryStateStatus,
  node: ReactNode,
  kind?: ErrorKind,
): ReactNode {
  if (slot === undefined || node == null) return node;
  return (
    <div
      {...native}
      data-slot="query-state"
      data-status={status}
      data-error-kind={kind}
      className={cn("contents", hidden)}
    >
      {node}
    </div>
  );
}

// As raízes de cada estado, montadas uma vez na peça: as props nativas vão a
// uma raiz só (com slot, ao invólucro dele).
interface StateRoots {
  className: string | undefined;
  root: (status: QueryStateStatus, slot?: unknown) => RootProps;
  nativeFor: (slot: unknown) => RootProps;
  bySlot: (slot: unknown, status: QueryStateStatus, node: ReactNode, kind?: ErrorKind) => ReactNode;
}

// A primeira busca: o slot `loading`, o `skeleton` (preset, nó ou nada) ou o bloco genérico.
function renderPending(
  roots: StateRoots,
  skeleton: QueryStateProps<unknown>["skeleton"],
  loadingSlot: QueryStateSlots["loading"],
): ReactNode {
  const slotNode = loadingSlot !== undefined && typeof loadingSlot !== "function";
  if (skeleton !== undefined && slotNode) {
    warnOnce(
      "QueryState: `slots.loading` e `skeleton` juntos; o slot vence e o `skeleton` é ignorado. Use um dos dois, ou o slot em função, que recebe `renderDefault` (o esqueleto) para embrulhá-lo.",
    );
  }
  // Slot em nó também é o lugar do carregando: fica na região que anuncia.
  if (slotNode) {
    return hasContent(loadingSlot) ? (
      <LoadingRegion {...roots.root("pending")} hideContent={false} className={roots.className}>
        {loadingSlot}
      </LoadingRegion>
    ) : null;
  }
  return roots.bySlot(
    loadingSlot,
    "pending",
    <>
      {renderSlot(loadingSlot, {}, () => {
        if (skeleton === undefined) {
          return (
            <DefaultSkeleton {...roots.root("pending", loadingSlot)} className={roots.className} />
          );
        }
        // O esqueleto do kit é a raiz: fica com o `data-slot` e o `data-preset`
        // dele, sem o `data-status` (o carregando é o próprio esqueleto).
        if (isSkeletonPreset(skeleton)) {
          return (
            <Skeleton
              {...skeleton}
              {...roots.nativeFor(loadingSlot)}
              className={cn(roots.className, skeleton.className)}
            />
          );
        }
        // `null` e `false` pedem sem esqueleto: nada é desenhado.
        if (!hasContent(skeleton)) return null;
        // O `<Skeleton preset>` do kit já anuncia: embrulhar daria duas regiões.
        if (isPresetElement(skeleton)) {
          return cloneElement(skeleton, {
            ...roots.nativeFor(loadingSlot),
            className: cn(roots.className, skeleton.props.className),
          } as Partial<SkeletonProps>);
        }
        return (
          <LoadingRegion
            {...roots.root("pending", loadingSlot)}
            hideContent={false}
            className={roots.className}
          >
            {skeleton}
          </LoadingRegion>
        );
      })}
    </>,
  );
}

interface ErrorStateOptions<T> {
  query: QueryStateProps<T>["query"];
  errorConfig: QueryStateProps<T>["error"];
  errorMessage: string | undefined;
  slots: QueryStateSlots | undefined;
  classNames: QueryStateProps<T>["classNames"];
  stateProps: Pick<EmptyStateProps, "frame" | "headingLevel" | "className">;
  buttonProps: NonNullable<EmptyStateProps["slotProps"]>["action"];
  children: QueryStateProps<T>["children"];
}

// A busca que falhou: o aviso com o dado antigo em tela, o 403 ou o erro com "Tentar de novo".
function ErrorState<T>({
  roots,
  query,
  errorConfig,
  errorMessage,
  slots,
  classNames,
  stateProps,
  buttonProps,
  children,
}: ErrorStateOptions<T> & { roots: StateRoots }): ReactNode {
  const { messages, icons } = useKit();
  const { data, error, refetch } = query;
  const { kind, detail, title, hint, icon, action, forbidden, dangerIcon } = resolveErrorView(
    error,
    errorConfig,
    { messages, icons, genericTitle: errorMessage ?? messages.loadError, refetch },
  );
  // Refetch em segundo plano que falhou: o dado antigo continua em tela, com aviso.
  if (data !== undefined && !forbidden) {
    return (
      <div
        {...roots.root("error")}
        data-error-kind={kind}
        className={cn("flex flex-col gap-3", roots.className)}
      >
        <StaleErrorAlert
          title={title}
          hint={hint}
          action={action}
          classNames={classNames}
          buttonProps={buttonProps}
        />
        {children(data)}
      </div>
    );
  }
  const statusName = forbidden ? "forbidden" : "error";
  const stateSlot = forbidden ? slots?.forbidden : slots?.error;
  const view = () => (
    <EmptyStateView
      {...roots.root(statusName, stateSlot)}
      {...stateProps}
      rootSlot="query-state"
      actionLook={errorActionLook}
      data-error-kind={kind}
      role="alert"
      icon={icon}
      title={title}
      description={hint}
      action={action}
      classNames={{
        icon: cn(dangerIcon && "text-destructive", classNames?.icon),
        title: classNames?.title,
        description: classNames?.description,
        action: classNames?.action,
      }}
    />
  );
  // O 403 tem slot próprio, que vence o `error`.
  if (forbidden) {
    return roots.bySlot(
      slots?.forbidden,
      "forbidden",
      renderSlot(slots?.forbidden, { error }, view),
      kind,
    );
  }
  return roots.bySlot(
    slots?.error,
    "error",
    renderSlot(slots?.error, { error, detail, refetch, kind }, view),
    kind,
  );
}

/**
 * Decide o que a tela de uma query mostra: carregando (esqueleto), erro, vazio
 * ou o conteúdo. O erro é dito pelo tipo da falha (`errorKind`): sem conexão,
 * rede, servidor, sessão expirada (401), sem acesso (403), não encontrado
 * (404) ou desconhecido, cada um com título, dica e ícone das `messages` e dos
 * `icons`; "Tentar de novo" (com `refetch`) só onde buscar de novo pode
 * mudar a resposta. Com dado em tela e nova busca em andamento, o conteúdo
 * fica e aparece a marca "Atualizando" (anunciada por uma região que já
 * existe antes); `refreshing="fade"` troca a marca pelo conteúdo esmaecido.
 * Com `filtered`, o vazio é o de busca sem resultado (`emptyFiltered`), com
 * "Limpar filtros" quando há `onClearFilters`.
 *
 * @example
 * <QueryState query={ordersQuery}>{(orders) => <OrderList orders={orders} />}</QueryState>
 *
 * @example
 * <QueryState
 *   query={ordersQuery}
 *   headingLevel={2}
 *   empty={{ title: "Nenhum pedido hoje", action: { label: "Novo pedido", href: "/pedidos/novo" } }}
 *   error={({ kind }) =>
 *     kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined
 *   }
 * >
 *   {(orders) => <OrderList orders={orders} />}
 * </QueryState>
 *
 * Contrato do erro (duck-typed, sem importar tipo do app): o status é lido de
 * `error.status` ou de `error.problem.status`; o detalhe, de
 * `error.problem.detail` ou `error.detail` (`errorStatus`, `errorDetail` e
 * `errorKind`, de `helpers`). A descrição do erro é, nesta ordem, o
 * `error.hint` do app, o detalhe do servidor e a dica do tipo; a
 * `error.message` crua nunca aparece (pode vir em inglês).
 *
 * O vazio e o erro são desenhados pelo `EmptyState`: `frame` e `headingLevel`
 * passam a ele, e a chave `EmptyState` do `KitDefaults` vale aqui também.
 * `slots` troca o conteúdo de cada estado (`loading`, `empty`, `error`,
 * `forbidden`); com `slots.loading` em nó e `skeleton` juntos, o slot vence e
 * o aviso sai no console. `className` é a raiz do estado em tela; as partes
 * estão em `queryStateParts`. Ambos somam aos dos padrões (chave `QueryState`
 * do `KitDefaults`). As props nativas e a `ref` vão à mesma raiz; o estado em
 * tela sai em `data-status` e o tipo da falha em `data-error-kind`
 * (`queryStateStates`).
 */
export function QueryState<T>(allProps: QueryStateProps<T>) {
  const {
    query,
    isEmpty = defaultIsEmpty,
    empty,
    filtered = false,
    emptyFiltered,
    onClearFilters,
    refreshing = "mark",
    error: errorConfig,
    errorMessage,
    frame,
    headingLevel,
    skeleton,
    slots,
    children,
    className: ownClassName,
    classNames,
    ...native
  } = useKitDefaults("QueryState", { ...allProps, hide: false });
  // O `hide` à parte: vai à raiz de cada estado e, no estado desenhado por
  // slot (que não recebe `className`), a um invólucro.
  const hidden = useHideFromDefaults("QueryState", allProps.hide);
  // O `slotProps.action` da chave `EmptyState` vale também no botão do aviso
  // com o dado em tela, que não passa pelo `EmptyState`.
  const { slotProps: emptyStateSlotProps } = useKitDefaults(
    "EmptyState",
    {} as Pick<EmptyStateProps, "slotProps">,
  );
  const className = cn(ownClassName, hidden) || undefined;
  const bySlot = (slot: unknown, status: QueryStateStatus, node: ReactNode, kind?: ErrorKind) =>
    withSlotRoot(slot, hidden, native, status, node, kind);
  // As props nativas vão a uma raiz só: com slot, ao invólucro do slot (o
  // `withSlotRoot`), e não ao padrão que o slot devolva pelo `renderDefault`.
  const nativeFor = (slot: unknown): RootProps => (slot === undefined ? native : {});
  // A raiz de cada estado: as props nativas, o `data-slot` e o estado.
  const root = (status: QueryStateStatus, slot?: unknown) =>
    ({ ...nativeFor(slot), "data-slot": "query-state", "data-status": status }) as RootProps;
  // O quadro do vazio e do erro: a moldura e o nível do título passam ao EmptyState.
  const stateProps = {
    frame,
    headingLevel,
    className: cn(className, classNames?.state) || undefined,
  };
  const { status, data, isFetching = false } = query;
  const { messages, icons } = useKit();
  // "Atualizando" sai pela região viva única do kit, só se a recarga passar de 400 ms.
  useAnnounceWhenSlow(isFetching, messages.refreshing);

  const roots: StateRoots = { className, root, nativeFor, bySlot };
  if (status === "pending") return renderPending(roots, skeleton, slots?.loading);
  if (status === "error") {
    return (
      <ErrorState
        roots={roots}
        query={query}
        errorConfig={errorConfig}
        errorMessage={errorMessage}
        slots={slots}
        classNames={classNames}
        stateProps={stateProps}
        buttonProps={emptyStateSlotProps?.action}
      >
        {children}
      </ErrorState>
    );
  }

  const value = data as T;
  if (isEmpty(value)) {
    const config = filtered
      ? filteredEmptyConfig(emptyFiltered, messages, icons.clearFilters, onClearFilters)
      : (empty ?? { title: messages.emptyTitle });
    return bySlot(
      slots?.empty,
      "empty",
      renderSlot(slots?.empty, { config, filtered }, () => (
        <EmptyStateView
          {...root("empty", slots?.empty)}
          data-filtered={filtered ? "" : undefined}
          {...stateProps}
          {...config}
          rootSlot="query-state"
          // Limpar a busca é saída, não criação: o mesmo peso da ação do erro.
          actionLook={filtered && onClearFilters ? errorActionLook : undefined}
          classNames={{
            icon: classNames?.icon,
            title: classNames?.title,
            description: classNames?.description,
            action: classNames?.action,
          }}
        />
      )),
    );
  }

  // Montar aqui é a troca do esqueleto pelo conteúdo: entra com fade curto.
  // Numa nova busca o nó fica o mesmo, e o conteúdo não pisca de novo.
  return (
    <div
      {...root("success")}
      data-fetching={isFetching || undefined}
      data-refreshing={refreshing}
      data-placeholder={query.isPlaceholderData || undefined}
      aria-busy={isFetching || undefined}
      className={cn(
        "motion-fade-in relative flex flex-col gap-2",
        // O dado de antes esmaece e volta com a resposta; a altura não muda.
        refreshing === "fade" &&
          "transition-opacity duration-(--duration-base) ease-enter motion-reduce:transition-none",
        refreshing === "fade" && isFetching && "opacity-50",
        className,
        classNames?.content,
      )}
    >
      {isFetching && refreshing === "mark" && (
        <RefreshingMark label={messages.refreshing} className={classNames?.refreshing} />
      )}
      {children(value)}
    </div>
  );
}
