import {
  cloneElement,
  isValidElement,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";

import { ActionButton, type IdlessAction } from "../../actions/action-bar/action-button";
import { Button } from "../../actions/button/button";
import { Alert } from "../alert/alert";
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
import { errorDetail, errorStatus } from "../../../lib/error-detail";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useHideFromDefaults } from "../../../lib/kit-defaults-context";
import { cn } from "../../../lib/utils";
import { inheritTextClass } from "../../../lib/role-family";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../primitives/empty";

/** A ação do vazio é uma `ActionConfig`; o `id` não serve (só há uma ação). */
export type EmptyAction = IdlessAction;

/** O que um estado vazio mostra: o que falta, por quê, e a ação que resolve. */
export interface EmptyConfig {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: EmptyAction;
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
 * vazio; `error`, o erro sem dado em tela (com dado, o aviso e o conteúdo
 * ficam); `forbidden`, o 403.
 */
export type QueryStateSlots = Slots<{
  loading: Record<string, never>;
  empty: { config: EmptyConfig };
  error: { error: unknown; detail?: string; refetch?: () => unknown };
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
  empty?: EmptyConfig;
  /** Texto do erro; sem ele, o `loadError` das mensagens do kit. */
  errorMessage?: string;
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
   * esqueleto ou o envoltório do conteúdo).
   */
  className?: string;
  /**
   * Classes por parte (`queryStateParts`) dos estados de vazio e de erro:
   * `icon`, `title`, `description` e `action`. No erro com o dado antigo em
   * tela, `title` e `action` vão ao aviso e ao botão de tentar de novo, e
   * `description` ao detalhe. `refreshing` é a marca "Atualizando" sobre o
   * conteúdo, durante uma nova busca.
   */
  classNames?: ClassNames<QueryStatePart>;
}

/** As partes do QueryState que aceitam classe em `classNames`. */
export const queryStateParts = ["icon", "title", "description", "action", "refreshing"] as const;
export type QueryStatePart = (typeof queryStateParts)[number];

/** Os `data-*` de estado do QueryState, na raiz do estado em tela. */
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

function EmptyView({
  config,
  className,
  classNames,
  ...props
}: RootProps & {
  config: EmptyConfig;
  className?: string;
  classNames?: ClassNames<QueryStatePart>;
}) {
  const { action } = config;
  return (
    <Empty {...props} className={cn("motion-fade-in border", className)}>
      <EmptyHeader data-slot="query-state-header">
        {config.icon && (
          <EmptyMedia data-slot="query-state-icon" variant="icon" className={classNames?.icon}>
            <IconSlot className="[&_svg:not([class*='size-'])]:size-6">{config.icon}</IconSlot>
          </EmptyMedia>
        )}
        <EmptyTitle data-slot="query-state-title" className={classNames?.title}>
          {config.title}
        </EmptyTitle>
        {config.description && (
          <EmptyDescription data-slot="query-state-description" className={classNames?.description}>
            {config.description}
          </EmptyDescription>
        )}
      </EmptyHeader>
      {action && action.show !== false && (
        <EmptyContent data-slot="query-state-content">
          <ActionButton
            action={action}
            variant="flat"
            color={action.destructive ? "destructive" : "primary"}
            className={classNames?.action}
          />
        </EmptyContent>
      )}
    </Empty>
  );
}

function RetryButton({
  refetch,
  variant = "outlined",
  size,
  className,
}: {
  refetch: () => unknown;
  variant?: "outlined";
  size?: "sm";
  className?: string;
}) {
  const { messages } = useKit();
  return (
    <Button
      variant={variant}
      color="neutral"
      size={size}
      className={className}
      onClick={() => void refetch()}
    >
      {messages.retry}
    </Button>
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
): ReactNode {
  if (slot === undefined || node == null) return node;
  return (
    <div
      {...native}
      data-slot="query-state"
      data-status={status}
      className={cn("contents", hidden)}
    >
      {node}
    </div>
  );
}

/**
 * Decide o que a tela de uma query mostra: carregando (esqueleto), sem acesso
 * (403, sem tentar de novo), erro (com "Tentar de novo" se há `refetch`), vazio
 * ou o conteúdo. Com dado em tela e nova busca em andamento, o conteúdo fica e
 * aparece a marca "Atualizando" (anunciada por uma região que já existe antes).
 *
 * @example
 * <QueryState query={ordersQuery}>{(orders) => <OrderList orders={orders} />}</QueryState>
 *
 * Contrato do erro (duck-typed, sem importar tipo do app): o 403 é lido de
 * `error.status` ou de `error.problem.status`; o detalhe, de `error.problem.detail`
 * ou `error.detail` (`errorStatus` e `errorDetail`, de `helpers`). A
 * `error.message` crua nunca aparece (pode vir em inglês).
 *
 * `slots` troca o conteúdo de cada estado (`loading`, `empty`, `error`,
 * `forbidden`); com `slots.loading` em nó e `skeleton` juntos, o slot vence e
 * o aviso sai no console. `className` é a raiz do estado em tela; as partes
 * (`queryStateParts`) são `icon`, `title`, `description`, `action` e
 * `refreshing`. Ambos somam aos dos padrões (chave `QueryState` do
 * `KitDefaults`). As props nativas e a `ref` vão à mesma raiz; o estado em
 * tela sai em `data-status` (`queryStateStates`).
 */
export function QueryState<T>(allProps: QueryStateProps<T>) {
  const {
    query,
    isEmpty = defaultIsEmpty,
    empty,
    errorMessage,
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
  const className = cn(ownClassName, hidden) || undefined;
  const bySlot = (slot: unknown, status: QueryStateStatus, node: ReactNode) =>
    withSlotRoot(slot, hidden, native, status, node);
  // A raiz de cada estado: as props nativas, o `data-slot` e o estado.
  const root = (status: QueryStateStatus) =>
    ({ ...native, "data-slot": "query-state", "data-status": status }) as RootProps;
  const { status, data, error, isFetching = false, refetch } = query;
  const { messages, icons } = useKit();
  const errorTitle = errorMessage ?? messages.loadError;
  // "Atualizando" sai pela região viva única do kit, só se a recarga passar de 400 ms.
  useAnnounceWhenSlow(isFetching, messages.refreshing);

  if (status === "pending") {
    const loadingSlot = slots?.loading;
    const slotNode = loadingSlot !== undefined && typeof loadingSlot !== "function";
    if (skeleton !== undefined && slotNode) {
      warnOnce(
        "QueryState: `slots.loading` e `skeleton` juntos; o slot vence e o `skeleton` é ignorado. Use um dos dois, ou o slot em função, que recebe `renderDefault` (o esqueleto) para embrulhá-lo.",
      );
    }
    // Slot em nó também é o lugar do carregando: fica na região que anuncia.
    if (slotNode) {
      return hasContent(loadingSlot) ? (
        <LoadingRegion {...root("pending")} hideContent={false} className={className}>
          {loadingSlot}
        </LoadingRegion>
      ) : null;
    }
    return bySlot(
      loadingSlot,
      "pending",
      <>
        {renderSlot(loadingSlot, {}, () => {
          if (skeleton === undefined) {
            return <DefaultSkeleton {...root("pending")} className={className} />;
          }
          // O esqueleto do kit é a raiz: fica com o `data-slot` e o `data-preset`
          // dele, sem o `data-status` (o carregando é o próprio esqueleto).
          if (isSkeletonPreset(skeleton)) {
            return (
              <Skeleton {...skeleton} {...native} className={cn(className, skeleton.className)} />
            );
          }
          // `null` e `false` pedem sem esqueleto: nada é desenhado.
          if (!hasContent(skeleton)) return null;
          // O `<Skeleton preset>` do kit já anuncia: embrulhar daria duas regiões.
          if (isPresetElement(skeleton)) {
            return cloneElement(skeleton, {
              ...native,
              className: cn(className, skeleton.props.className),
            } as Partial<SkeletonProps>);
          }
          return (
            <LoadingRegion {...root("pending")} hideContent={false} className={className}>
              {skeleton}
            </LoadingRegion>
          );
        })}
      </>,
    );
  }

  if (status === "error") {
    const forbidden = errorStatus(error) === 403;
    const detail = errorDetail(error);
    // Refetch em segundo plano que falhou: o dado antigo continua em tela, com aviso.
    if (data !== undefined && !forbidden) {
      return (
        <div {...root("error")} className={cn("flex flex-col gap-3", className)}>
          <Alert
            tone="danger"
            title={errorTitle}
            classNames={{ icon: classNames?.icon, title: classNames?.title }}
          >
            {detail && <p className={cn(inheritTextClass, classNames?.description)}>{detail}</p>}
            {refetch && (
              <RetryButton refetch={refetch} size="sm" className={cn("mt-2", classNames?.action)} />
            )}
          </Alert>
          {children(data)}
        </div>
      );
    }
    if (forbidden) {
      return bySlot(
        slots?.forbidden,
        "forbidden",
        renderSlot(slots?.forbidden, { error }, () => (
          <Empty {...root("forbidden")} className={cn("border", className)} role="alert">
            <EmptyHeader data-slot="query-state-header">
              <EmptyMedia data-slot="query-state-icon" variant="icon" className={classNames?.icon}>
                {icons.forbidden}
              </EmptyMedia>
              <EmptyTitle data-slot="query-state-title" className={classNames?.title}>
                {messages.noAccessTitle}
              </EmptyTitle>
              <EmptyDescription
                data-slot="query-state-description"
                className={classNames?.description}
              >
                {messages.noAccessDescription}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )),
      );
    }
    return bySlot(
      slots?.error,
      "error",
      renderSlot(slots?.error, { error, detail, refetch }, () => (
        <Empty {...root("error")} className={cn("border", className)} role="alert">
          <EmptyHeader data-slot="query-state-header">
            <EmptyMedia
              data-slot="query-state-icon"
              variant="icon"
              className={cn("text-destructive", classNames?.icon)}
            >
              {icons.danger}
            </EmptyMedia>
            <EmptyTitle data-slot="query-state-title" className={classNames?.title}>
              {errorTitle}
            </EmptyTitle>
            {detail && (
              <EmptyDescription
                data-slot="query-state-description"
                className={classNames?.description}
              >
                {detail}
              </EmptyDescription>
            )}
          </EmptyHeader>
          {refetch && (
            <EmptyContent data-slot="query-state-content">
              <RetryButton refetch={refetch} className={classNames?.action} />
            </EmptyContent>
          )}
        </Empty>
      )),
    );
  }

  const value = data as T;
  if (isEmpty(value)) {
    const config = empty ?? { title: messages.emptyTitle };
    return bySlot(
      slots?.empty,
      "empty",
      renderSlot(slots?.empty, { config }, () => (
        <EmptyView
          {...root("empty")}
          config={config}
          className={className}
          classNames={classNames}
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
      className={cn("motion-fade-in flex flex-col gap-2", className)}
    >
      {isFetching && (
        <p
          aria-hidden
          data-slot="query-state-refreshing"
          className={cn(
            "flex items-center gap-1.5 self-end text-meta text-muted-foreground",
            classNames?.refreshing,
          )}
        >
          <KitIcon
            name="loading"
            className="animate-spin motion-reduce:animate-none [&_svg]:size-3.5!"
          />
          {messages.refreshing}
        </p>
      )}
      {children(value)}
    </div>
  );
}
