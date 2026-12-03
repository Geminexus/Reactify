import type { ReactNode } from "react";

import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import { Alert } from "../alert/alert";
import { Skeleton } from "../skeleton/skeleton";
import type { DataState } from "../../../lib/data-state";
import type { ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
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

/** O que um estado vazio mostra: o que falta, por quê, e a ação que resolve. */
export interface EmptyConfig {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ActionConfig;
}

export interface QueryStateProps<T> {
  /**
   * Estado da busca (`DataState`): carregando, erro, sucesso com o dado e o
   * "atualizando" de quem já tem dado.
   */
  query: DataState<T>;
  /** Diz se o dado, já carregado, conta como vazio (lista sem itens). */
  isEmpty?: (data: T) => boolean;
  /** O que o vazio mostra: o que falta e a ação que resolve. */
  empty: EmptyConfig;
  /** Texto do erro; sem ele, o `loadError` das mensagens do kit. */
  errorMessage?: string;
  /** Esqueleto do conteúdo; sem ele, um bloco genérico. */
  skeleton?: ReactNode;
  /** Desenha o conteúdo com o dado carregado (e não vazio). */
  children: (data: T) => ReactNode;
  /**
   * Classes extras na raiz do estado que está em tela (o vazio, o erro, o
   * esqueleto padrão ou o envoltório do conteúdo). Um `skeleton` próprio
   * não recebe classe.
   */
  className?: string;
  /**
   * Classes por parte (`queryStateParts`) dos estados de vazio e de erro:
   * `icon`, `title`, `description` e `action`. No erro com o dado antigo em
   * tela, `title` e `action` vão ao aviso e ao botão de tentar de novo, e
   * `description` ao detalhe.
   */
  classNames?: ClassNames<QueryStatePart>;
}

/** As partes do QueryState que aceitam classe em `classNames`. */
export const queryStateParts = ["icon", "title", "description", "action"] as const;
export type QueryStatePart = (typeof queryStateParts)[number];

/** Campo de um valor desconhecido, sem supor o formato: `undefined` se não for objeto. */
function field(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null) return undefined;
  const read: unknown = Reflect.get(value, key);
  return read ?? undefined;
}

/**
 * Status HTTP do erro, lido por estrutura (o kit não conhece o tipo de erro do
 * app): `error.status`, ou `error.problem.status` quando o erro carrega um
 * Problem Details (RFC 7807) em `.problem`.
 */
function errorStatus(error: unknown): number | undefined {
  const status = field(error, "status") ?? field(field(error, "problem"), "status");
  return typeof status === "number" ? status : undefined;
}

/**
 * Detalhe do servidor, quando o erro o expõe por estrutura (`error.problem.detail`
 * ou `error.detail`). Nunca a `message` crua, que pode vir em inglês ("Failed to fetch").
 */
function errorDetail(error: unknown): string | undefined {
  const detail = field(field(error, "problem"), "detail") ?? field(error, "detail");
  return typeof detail === "string" && detail ? detail : undefined;
}

function DefaultSkeleton({ className }: { className?: string }) {
  const { messages } = useKit();
  return (
    <div
      role="status"
      aria-label={messages.loading}
      className={cn("flex flex-col gap-3", className)}
    >
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  );
}

function EmptyView({
  config,
  className,
  classNames,
}: {
  config: EmptyConfig;
  className?: string;
  classNames?: ClassNames<QueryStatePart>;
}) {
  const { action } = config;
  return (
    <Empty className={cn("motion-fade-in border", className)}>
      <EmptyHeader>
        {config.icon && (
          <EmptyMedia variant="icon" className={classNames?.icon}>
            <IconSlot className="[&_svg:not([class*='size-'])]:size-6">{config.icon}</IconSlot>
          </EmptyMedia>
        )}
        <EmptyTitle className={classNames?.title}>{config.title}</EmptyTitle>
        {config.description && (
          <EmptyDescription className={classNames?.description}>
            {config.description}
          </EmptyDescription>
        )}
      </EmptyHeader>
      {action && action.show !== false && (
        <EmptyContent>
          <Button
            variant="flat"
            color={action.destructive ? "destructive" : "primary"}
            className={classNames?.action}
            disabled={Boolean(action.disabled)}
            onClick={action.onSelect}
          >
            {action.icon && <IconSlot>{action.icon}</IconSlot>}
            {action.label}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}

/**
 * Decide o que a tela de uma query mostra: carregando (esqueleto), sem acesso
 * (403, sem tentar de novo), erro (com "Tentar de novo"), vazio ou o conteúdo.
 * Com dado em tela e nova busca em andamento, o conteúdo fica e aparece a marca
 * "Atualizando".
 *
 * Contrato do erro (duck-typed, sem importar tipo do app): o 403 é lido de
 * `error.status` ou de `error.problem.status`; o detalhe, de `error.problem.detail`
 * ou `error.detail`. A `error.message` crua nunca aparece (pode vir em inglês).
 *
 * `className` é a raiz do estado em tela; as partes (`queryStateParts`) são
 * `icon`, `title`, `description` e `action`. Ambos somam aos dos padrões
 * (chave `QueryState` do `KitDefaults`).
 */
export function QueryState<T>(allProps: QueryStateProps<T>) {
  const { query, isEmpty, empty, errorMessage, skeleton, children, className, classNames } =
    useKitDefaults("QueryState", allProps);
  const { status, data, error, isFetching, refetch } = query;
  const { messages, icons } = useKit();
  const errorTitle = errorMessage ?? messages.loadError;

  if (status === "pending") return <>{skeleton ?? <DefaultSkeleton className={className} />}</>;

  if (status === "error") {
    const forbidden = errorStatus(error) === 403;
    const detail = errorDetail(error);
    // Refetch em segundo plano que falhou: o dado antigo continua em tela, com aviso.
    if (data !== undefined && !forbidden) {
      return (
        <div className={cn("flex flex-col gap-3", className)}>
          <Alert
            tone="danger"
            title={errorTitle}
            classNames={{ icon: classNames?.icon, title: classNames?.title }}
          >
            {detail && <p className={classNames?.description}>{detail}</p>}
            <Button
              variant="outlined"
              color="neutral"
              size="sm"
              className={cn("mt-2", classNames?.action)}
              onClick={() => void refetch()}
            >
              {messages.retry}
            </Button>
          </Alert>
          {children(data as T)}
        </div>
      );
    }
    if (forbidden) {
      return (
        <Empty className={cn("border", className)} role="alert">
          <EmptyHeader>
            <EmptyMedia variant="icon" className={classNames?.icon}>
              {icons.forbidden}
            </EmptyMedia>
            <EmptyTitle className={classNames?.title}>{messages.noAccessTitle}</EmptyTitle>
            <EmptyDescription className={classNames?.description}>
              {messages.noAccessDescription}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      );
    }
    return (
      <Empty className={cn("border", className)} role="alert">
        <EmptyHeader>
          <EmptyMedia variant="icon" className={cn("text-destructive", classNames?.icon)}>
            {icons.danger}
          </EmptyMedia>
          <EmptyTitle className={classNames?.title}>{errorTitle}</EmptyTitle>
          {detail && (
            <EmptyDescription className={classNames?.description}>{detail}</EmptyDescription>
          )}
        </EmptyHeader>
        <EmptyContent>
          <Button
            variant="outlined"
            color="neutral"
            className={classNames?.action}
            onClick={() => void refetch()}
          >
            {messages.retry}
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const value = data as T;
  if (isEmpty?.(value)) {
    return <EmptyView config={empty} className={className} classNames={classNames} />;
  }

  // Montar aqui é a troca do esqueleto pelo conteúdo: entra com fade curto.
  // Numa nova busca o nó fica o mesmo, e o conteúdo não pisca de novo.
  return (
    <div className={cn("motion-fade-in flex flex-col gap-2", className)}>
      {isFetching && (
        <p
          role="status"
          className="flex items-center gap-1.5 self-end text-meta text-muted-foreground"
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
