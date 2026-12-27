import type { ComponentPropsWithRef, ReactNode } from "react";

import { ActionButton, type IdlessAction } from "../../actions/action-bar/action-button";
import type { HeadingLevel } from "../../../foundations/vocabulary";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { errorDetail, errorKind, errorStatus, type ErrorKind } from "../../../lib/error-detail";
import { headingTag } from "../../../lib/heading";
import { IconSlot } from "../../../lib/icon-slot";
import type { KitIcons } from "../../../lib/icons";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages/types";
import { cn } from "../../../lib/utils";
import { kindView } from "../query-state/error-kind-view";

/**
 * O que a tela diz: um tipo de falha (`ErrorKind`, o mesmo do `QueryState` e
 * do `errorKind` de `helpers`) ou `maintenance` (o app fora do ar de propósito).
 */
export type ErrorPageKind = ErrorKind | "maintenance";

/**
 * As partes da `ErrorPage`, para `classNames`: `body` (a coluna centrada),
 * `media` (a ilustração do app), `code` (o número grande), `icon` (o ícone do
 * tipo), `title`, `description`, `actions` (a linha dos botões), `action`
 * (cada botão) e `content` (o `children`, abaixo das ações).
 */
export const errorPageParts = [
  "body",
  "media",
  "code",
  "icon",
  "title",
  "description",
  "actions",
  "action",
  "content",
] as const;
export type ErrorPagePart = (typeof errorPageParts)[number];

/** Os `data-*` de estado da `ErrorPage`, para estilo por CSS e para os testes. */
export const errorPageStates = [
  {
    part: "root",
    attr: "data-kind",
    values: [
      "offline",
      "network",
      "server",
      "unauthorized",
      "forbidden",
      "notFound",
      "unknown",
      "maintenance",
    ],
    when: "O tipo em vigor: o do `status`, senão o do `error` (`errorKind`), senão `unknown`.",
  },
  { part: "root", attr: "data-fill", when: "A tela ocupa a altura visível (`fill`)." },
] as const satisfies readonly StateAttribute<ErrorPagePart>[];

/** A ação da `ErrorPage`: uma `ActionConfig` sem `id` obrigatório. */
export type ErrorPageAction = IdlessAction;

/** O que os slots da `ErrorPage` recebem: a falha já lida. */
export interface ErrorPageVars {
  /** O tipo em vigor. */
  kind: ErrorPageKind;
  /** O status HTTP: o do `status` numérico, o do `error` ou o do tipo (404, 403, 500…). */
  status?: number;
  /** O detalhe do servidor (`errorDetail`), quando o `error` o tem. */
  detail?: string;
}

export interface ErrorPageProps
  extends Omit<ComponentPropsWithRef<"div">, "title">, KitCommonProps {
  /**
   * O que aconteceu: o status HTTP (`404`, `403`, `500`, `401`, `503`…) ou o
   * tipo (`"notFound"`, `"forbidden"`, `"server"`, `"offline"`,
   * `"maintenance"`…). Decide título, descrição, ícone e ações padrão. Vence
   * o `error`.
   */
  status?: number | ErrorPageKind;
  /**
   * O erro capturado (o do error boundary do roteador, o de uma busca): o
   * tipo sai dele por estrutura (`errorKind`: `error.status`, falha de rede,
   * sem conexão) e a descrição padrão, do detalhe que ele expõe
   * (`errorDetail`), nunca da `message` crua.
   *
   * @example
   * // React Router
   * export function ErrorBoundary() {
   *   return <ErrorPage error={useRouteError()} onRetry={() => window.location.reload()} />;
   * }
   */
  error?: unknown;
  /** Título no lugar do padrão do tipo. `null` tira. */
  title?: ReactNode;
  /** Descrição no lugar do detalhe do erro e do padrão do tipo. `null` tira. */
  description?: ReactNode;
  /**
   * O número grande acima do título, no lugar do ícone: `true` mostra o
   * status HTTP do tipo (404, 403, 500, 503); um nó mostra o que for dado
   * (`"Ops"`). Sem status conhecido (sem conexão, falha de rede), `true` fica
   * no ícone. Padrão: `false`.
   */
  code?: boolean | ReactNode;
  /** Ícone no lugar do padrão do tipo (dos `icons` do `KitProvider`). `null` tira. */
  icon?: ReactNode;
  /**
   * Ilustração do app acima de tudo (imagem, SVG), no lugar do ícone e do
   * número. Decorativa: o título diz o que houve.
   */
  media?: ReactNode;
  /**
   * As ações, no lugar das padrão: a primeira sai em destaque e as outras,
   * em contorno. `[]` tira todas. Sem a prop, valem "Tentar de novo" (com
   * `onRetry`, nos tipos em que tentar ajuda) e "Voltar ao início"
   * (`homeHref`).
   *
   * @example
   * actions={[{ label: "Pedir acesso", onSelect: requestAccess }, { label: "Trocar de conta", href: "/sair" }]}
   */
  actions?: readonly ErrorPageAction[];
  /**
   * Para onde vai "Voltar ao início". `false` tira a ação. Padrão: `"/"`.
   */
  homeHref?: string | false;
  /**
   * Liga o "Tentar de novo" nos tipos em que tentar ajuda (servidor, rede,
   * sem conexão, manutenção e falha desconhecida; não em 401, 403 e 404).
   * Devolvendo uma promessa, o botão fica em andamento até ela terminar.
   */
  onRetry?: () => void | Promise<unknown>;
  /**
   * Ocupa a altura visível e centra o conteúdo: a do `main` do `AppShell`
   * ou, fora dele, a da tela. `false` deixa a altura do conteúdo (dentro de
   * uma `Page`, de um cartão ou de um painel). Padrão: `true`.
   */
  fill?: boolean;
  /** O nível do título. Padrão: `1` (a tela é a página). */
  headingLevel?: HeadingLevel;
  /** Conteúdo extra abaixo das ações: uma busca, links úteis, o contato do suporte. */
  children?: ReactNode;
  /** Classes por parte (`errorPageParts`); somam às do kit. */
  classNames?: ClassNames<ErrorPagePart>;
  /**
   * Conteúdo das partes, com a falha já lida (`{ kind, status, detail }`) e o
   * padrão (`renderDefault`): `media`, `code`, `icon` e `actions`.
   */
  slots?: Slots<{
    media: ErrorPageVars;
    code: ErrorPageVars;
    icon: ErrorPageVars;
    actions: ErrorPageVars;
  }>;
}

const kinds: readonly ErrorPageKind[] = [
  "offline",
  "network",
  "server",
  "unauthorized",
  "forbidden",
  "notFound",
  "unknown",
  "maintenance",
];

// O status HTTP que representa cada tipo no número grande; os sem resposta
// do servidor (sem conexão, rede, desconhecido) não têm número.
const kindStatus: Partial<Record<ErrorPageKind, number>> = {
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  server: 500,
  maintenance: 503,
};

// O tipo em vigor: o `status` (número ou tipo) vence o `error`.
function resolveKind(status: ErrorPageProps["status"], error: unknown): ErrorPageKind {
  if (typeof status === "string") {
    if (kinds.includes(status)) return status;
    warnOnce(
      `ErrorPage: status "${String(status)}" não é um tipo conhecido; vale "unknown". Use um status HTTP ou um de: ${kinds.join(", ")}.`,
    );
    return "unknown";
  }
  if (typeof status === "number") return errorKind({ status });
  return error === undefined ? "unknown" : errorKind(error);
}

/** O padrão do tipo na tela inteira: o do `kindView`, com os textos de página. */
function pageView(kind: ErrorPageKind, messages: KitMessages, icons: KitIcons) {
  if (kind === "maintenance") {
    return {
      title: messages.maintenanceTitle,
      hint: messages.maintenanceDescription,
      icon: icons.maintenance,
      retry: true,
      danger: false,
    };
  }
  const view = kindView(kind, messages, icons, messages.pageErrorTitle);
  // A página que não existe fala de página, não de item.
  if (kind === "notFound") {
    return {
      ...view,
      title: messages.pageNotFoundTitle,
      hint: messages.pageNotFoundDescription,
    };
  }
  return view;
}

/**
 * A tela inteira de um estado do app: página que não existe, sem acesso,
 * falha do servidor, sem conexão, manutenção. O `status` (ou o `error`
 * capturado) decide título, descrição, ícone e ações, com os textos das
 * `messages` do `KitProvider`; cada parte se troca por prop. É o desenho de
 * tela cheia do erro do `QueryState` (a mesma classificação, `errorKind`):
 * numa área da página, use o `QueryState`; quando a página inteira não tem o
 * que mostrar, esta.
 *
 * Centrada na altura visível (a do `main` do `AppShell` ou a da tela);
 * `fill={false}` dentro de uma `Page` ou de um cartão. O título é um `<h1>`
 * (`headingLevel`). A raiz é contêiner: abaixo de 28rem do próprio espaço, os
 * botões empilham na largura toda.
 *
 * @example
 * <ErrorPage status={404} />
 *
 * @example
 * <ErrorPage status={500} code onRetry={() => window.location.reload()} />
 */
export function ErrorPage(allProps: ErrorPageProps) {
  const {
    status,
    error,
    title,
    description,
    code = false,
    icon,
    media,
    actions,
    homeHref = "/",
    onRetry,
    fill = true,
    headingLevel = 1,
    children,
    className,
    classNames,
    slots,
    ...rest
  } = useKitDefaults("ErrorPage", allProps);
  const { messages, icons } = useKit();
  const kind = resolveKind(status, error);
  const view = pageView(kind, messages, icons);
  const detail = error === undefined ? undefined : errorDetail(error);
  const httpStatus =
    (typeof status === "number" ? status : undefined) ??
    (status === undefined ? errorStatus(error) : undefined) ??
    kindStatus[kind];
  const vars: ErrorPageVars = { kind, status: httpStatus, detail };

  const shownTitle = title !== undefined ? title : view.title;
  const shownDescription = description !== undefined ? description : (detail ?? view.hint);
  const Title = headingTag(headingLevel);

  // O número grande ocupa a casa do ícone; sem status conhecido, `true` fica no ícone.
  const codeNode = code === true ? httpStatus : code === false ? undefined : code;
  const showCode = hasContent(codeNode) || slots?.code !== undefined;
  const hasMedia = hasContent(media) || slots?.media !== undefined;
  const shownIcon = icon !== undefined ? icon : view.icon;
  const showIcon = !hasMedia && (!showCode || icon != null) && shownIcon != null;

  const defaultActions: ErrorPageAction[] = [
    ...(view.retry && onRetry ? [{ label: messages.retry, onSelect: onRetry }] : []),
    ...(homeHref === false ? [] : [{ label: messages.backToHome, href: homeHref }]),
  ];
  const shownActions = (actions ?? defaultActions).filter((action) => action.show !== false);

  return (
    <div
      {...rest}
      data-slot="error-page"
      data-kind={kind}
      data-fill={fill || undefined}
      className={cn(
        "@container motion-fade-in flex w-full flex-col items-center justify-center px-6 py-12",
        // A altura visível do `main` do shell; fora dele, a da tela.
        fill && "min-h-[var(--shell-main-height,100dvh)]",
        className,
      )}
    >
      <div
        data-slot="error-page-body"
        className={cn("flex w-full max-w-md flex-col items-center text-center", classNames?.body)}
      >
        {hasMedia && (
          <div
            aria-hidden
            data-slot="error-page-media"
            className={cn("mb-8 flex max-w-full justify-center", classNames?.media)}
          >
            {renderSlot(slots?.media, vars, () => media)}
          </div>
        )}
        {showCode && !hasMedia && (
          <p
            data-slot="error-page-code"
            className={cn(
              "mb-4 text-hero leading-none font-semibold text-muted-foreground tabular-nums",
              classNames?.code,
            )}
          >
            {renderSlot(slots?.code, vars, () => codeNode)}
          </p>
        )}
        {showIcon && (
          <div
            aria-hidden
            data-slot="error-page-icon"
            className={cn(
              "mb-6 flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground",
              // O ícone padrão de falha sai no tom de erro; o do app, como veio.
              view.danger && icon === undefined && "bg-state-danger text-state-danger-foreground",
              classNames?.icon,
            )}
          >
            {renderSlot(slots?.icon, vars, () => (
              <IconSlot className="[&_svg:not([class*='size-'])]:size-6">{shownIcon}</IconSlot>
            ))}
          </div>
        )}
        {shownTitle != null && (
          <Title
            data-slot="error-page-title"
            className={cn("text-heading text-balance text-foreground", classNames?.title)}
          >
            {shownTitle}
          </Title>
        )}
        {shownDescription != null && (
          <p
            data-slot="error-page-description"
            className={cn(
              "mt-2 text-body text-pretty text-muted-foreground",
              classNames?.description,
            )}
          >
            {shownDescription}
          </p>
        )}
        {(shownActions.length > 0 || slots?.actions !== undefined) && (
          <div
            data-slot="error-page-actions"
            className={cn(
              // Estreito, os botões empilham na largura toda (alvo de toque
              // inteiro); a partir de 28rem do próprio espaço (a largura da coluna),
              // ficam lado a lado no centro, do tamanho do texto.
              "mt-8 flex w-full flex-col gap-2 @min-[28rem]:w-auto @min-[28rem]:flex-row @min-[28rem]:flex-wrap @min-[28rem]:justify-center",
              classNames?.actions,
            )}
          >
            {renderSlot(slots?.actions, vars, () =>
              shownActions.map((action, index) => (
                <ActionButton
                  key={action.id ?? index}
                  action={action}
                  variant={index === 0 ? "flat" : "outlined"}
                  color={action.destructive ? "destructive" : index === 0 ? "primary" : "neutral"}
                  className={classNames?.action}
                />
              )),
            )}
          </div>
        )}
        {hasContent(children) && (
          <div
            data-slot="error-page-content"
            className={cn("mt-8 w-full text-ui text-muted-foreground", classNames?.content)}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
