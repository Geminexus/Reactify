import type { ReactNode } from "react";

import { ActionButton } from "../../actions/action-bar/action-button";
import { LazyAlert } from "../alert/lazy-alert";
import type { EmptyAction, EmptyStateProps } from "../empty-state/empty-state";
import { hasContent, type ClassNames } from "../../../lib/customization";
import { errorDetail, errorKind, errorStatus } from "../../../lib/error-detail";
import type { KitIcons } from "../../../lib/icons";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages/types";
import { inheritTextClass } from "../../../lib/role-family";
import { cn } from "../../../lib/utils";
import { kindView } from "./error-kind-view";
import type { ErrorInfo, QueryStatePart, QueryStateProps } from "./query-state";

// As peças internas do `QueryState`: o erro resolvido, o aviso com o dado
// antigo em tela e a marca "Atualizando".

// Uma ação só no erro, de quem for (o "Tentar de novo" ou a do app): contorno
// neutro. O erro já pede atenção pelo ícone e pelo `role="alert"`; o azul
// cheio fica para a ação que cria algo (o vazio), e o aviso com o dado em tela
// usa o mesmo peso.
export const errorActionLook = { variant: "outlined", color: "neutral" } as const;

// O erro resolvido: o padrão do tipo da falha (`kindView`) com o que o app
// pede por cima (`error`). `undefined` fica no padrão; `null` tira a parte. A
// ação do app à vista vence o "Tentar de novo"; `null` tira as duas, e a de
// `show: false` conta como ausente.
export function resolveErrorView(
  error: unknown,
  config: QueryStateProps<unknown>["error"],
  options: {
    messages: KitMessages;
    icons: KitIcons;
    genericTitle: string;
    refetch?: () => unknown;
  },
) {
  const { messages, icons, genericTitle, refetch } = options;
  const kind = errorKind(error);
  const detail = errorDetail(error);
  const info: ErrorInfo = { kind, error, status: errorStatus(error), detail };
  const custom = typeof config === "function" ? config(info) : config;
  const base = kindView(kind, messages, icons, genericTitle);
  const appAction = custom?.action && custom.action.show !== false ? custom.action : undefined;
  const retryAction: EmptyAction | undefined =
    custom?.action !== null && base.retry && refetch !== undefined
      ? { label: messages.retry, onSelect: () => void refetch() }
      : undefined;
  return {
    kind,
    detail,
    title: custom?.title !== undefined ? custom.title : base.title,
    hint: custom?.hint !== undefined ? custom.hint : (detail ?? base.hint),
    icon: custom?.icon !== undefined ? custom.icon : base.icon,
    action: appAction ?? retryAction,
    forbidden: kind === "forbidden",
    // O ícone padrão de perigo sai em cor destrutiva; o do app, como veio.
    dangerIcon: base.danger && custom?.icon === undefined,
  };
}

// O aviso do erro com o dado antigo em tela (a nova busca falhou): o `Alert`
// com a dica e a ação, no mesmo peso da ação do erro. O `Alert` chega sob
// demanda (`LazyAlert`): só este caso raro paga o peso dele.
export function StaleErrorAlert({
  title,
  hint,
  action,
  classNames,
  buttonProps,
}: {
  title: ReactNode;
  hint: ReactNode;
  action: EmptyAction | undefined;
  classNames: ClassNames<QueryStatePart> | undefined;
  buttonProps: NonNullable<EmptyStateProps["slotProps"]>["action"];
}) {
  return (
    <LazyAlert
      tone="danger"
      title={title}
      className={classNames?.state}
      classNames={{ icon: classNames?.icon, title: classNames?.title }}
    >
      {hasContent(hint) && (
        <div className={cn(inheritTextClass, classNames?.description)}>{hint}</div>
      )}
      {action && (
        <ActionButton
          action={action}
          variant={errorActionLook.variant}
          color={action.destructive ? "destructive" : errorActionLook.color}
          size="sm"
          className={cn("mt-2", classNames?.action)}
          buttonProps={buttonProps}
        />
      )}
    </LazyAlert>
  );
}

// A marca "Atualizando" com o dado em tela: só visual (o anúncio sai pela
// região viva do kit, no `useAnnounceWhenSlow`).
export function RefreshingMark({ label, className }: { label: string; className?: string }) {
  return (
    <p
      aria-hidden
      data-slot="query-state-refreshing"
      // Sobre o conteúdo, no canto de cima: aparecer e sumir não muda a
      // altura de nada (a lista não pula a cada nova busca).
      className={cn(
        "pointer-events-none absolute end-0 top-0 z-10 flex items-center gap-1.5 rounded-full bg-background/90 px-2 py-0.5 text-meta text-muted-foreground shadow-xs",
        className,
      )}
    >
      <KitIcon
        name="loading"
        className="animate-spin motion-reduce:animate-none [&_svg]:size-3.5!"
      />
      {label}
    </p>
  );
}
