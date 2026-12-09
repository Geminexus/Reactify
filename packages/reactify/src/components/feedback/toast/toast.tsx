import { type ReactNode } from "react";
import { toast as sonnerToast } from "sonner";

import { Button } from "../../actions/button/button";
import { ActionButton, type IdlessAction } from "../../actions/action-bar/action-button";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import type { ClassNames } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { ToasterHost, type ToasterProps } from "../../../lib/toaster-host";
import { hasToasterHost, toasterHostDuration } from "../../../lib/toaster-mounted";
import { cn } from "../../../lib/utils";

/**
 * Tom do toast: escolhe o ícone e a cor dele. `neutral` é o aviso sem
 * semântica (sem ícone); `loading` é o estado do `toast.promise` e do
 * `toast.loading`.
 */
export type ToastTone = "neutral" | "success" | "info" | "warning" | "danger" | "loading";

export type ToastId = string | number;

/**
 * Ação do toast: o mesmo formato da ação do vazio (`ActionConfig` com `id`
 * opcional). `show: false` não a desenha. Com `href`, o botão vira o link do
 * app. Clicar roda `onSelect`, dispensa o toast e dá `onClose("action")`.
 */
export type ToastAction = IdlessAction;

/** Por que o toast saiu: clicou na ação, dispensou (X, arrasto, `toast.dismiss`) ou o tempo acabou. */
export type ToastCloseReason = "action" | "dismiss" | "timeout";

// Tempo na tela: o do `Toaster` (4 s) e, com ação, mais longo, para dar tempo
// de ler e clicar. Regra interna, sem prop.
const ACTION_DURATION = 8000;

export interface ToastOptions {
  /** Id estável: um toast novo com o mesmo id substitui o que está na tela. */
  id?: ToastId;
  /** Detalhe e próximo passo, abaixo do título. */
  description?: ReactNode;
  /** Ação rápida ligada ao que aconteceu ("Desfazer", "Ver pedido"). */
  action?: ToastAction;
  /**
   * Tempo na tela em ms; o da chamada sempre vence. Padrão: o `duration` do
   * `Toaster` (4000). Com `action`, o maior entre ele e 8000, para dar tempo
   * de ler e clicar. `Infinity` fica até dispensar.
   */
  duration?: number;
  /** Troca o ícone do tom; `false` tira o ícone. */
  icon?: ReactNode | false;
  /** `false` tira o X e o gesto de arrastar: o toast só sai pelo tempo ou por `toast.dismiss`. */
  dismissible?: boolean;
  /**
   * Chamado uma vez, quando o toast sai, com o motivo. Um toast trocado por
   * outro de mesmo `id` não chama o `onClose` do anterior.
   */
  onClose?: (reason: ToastCloseReason) => void;
  /** Classes extras no cartão do toast. Somam às dos padrões (chave `Toast`). */
  className?: string;
  /**
   * Classes por parte (`toastParts`): `icon`, `title`, `description`,
   * `action` e `close`. O `close` já tem margem responsiva
   * (`sm:-my-2 sm:-me-2`): para trocá-la, use o mesmo prefixo.
   */
  classNames?: ClassNames<ToastPart>;
}

/** As partes do Toast que aceitam classe em `classNames`. */
export const toastParts = ["icon", "title", "description", "action", "close"] as const;
export type ToastPart = (typeof toastParts)[number];

/** Texto de cada fase do `toast.promise`; sucesso e erro podem ler o resultado. */
export interface ToastPromiseMessages<T> {
  loading: ReactNode;
  success: ReactNode | ((value: T) => ReactNode);
  error: ReactNode | ((reason: unknown) => ReactNode);
}

// Cor do ícone por tom; o texto fica na cor do popover. `loading` usa o
// texto apagado: andamento não é estado de sucesso nem de erro. O neutro não
// tem ícone próprio; a cor vale para o `icon` que a chamada der.
const toneIconClasses: Record<ToastTone, string> = {
  neutral: "text-muted-foreground",
  success: "text-state-success-foreground",
  info: "text-state-info-foreground",
  warning: "text-state-warning-foreground",
  danger: "text-state-danger-foreground",
  loading: "text-muted-foreground",
};

export interface ToastCardProps {
  tone: ToastTone;
  title: ReactNode;
  description?: ReactNode;
  action?: ToastAction;
  /** Troca o ícone do tom; `false` tira o ícone. O tom neutro não tem ícone. */
  icon?: ReactNode | false;
  /** `false` tira o botão de fechar. */
  dismissible?: boolean;
  /** Chamado ao clicar no fechar (`"dismiss"`) e depois da ação (`"action"`). */
  onDismiss: (reason: "action" | "dismiss") => void;
  className?: string;
  classNames?: ClassNames<ToastPart>;
}

/**
 * O cartão do toast, sem o host: o `Toaster` o desenha por `toast.*`. Fora
 * do kit, só a bancada (stories) e o site de docs (miniatura, Uso e Anatomia
 * do Toaster) o usam, para desenhar o cartão parado sem montar um segundo
 * host. Sai pela raiz só por isso: não é API para o app, que usa `toast.*`.
 *
 * @internal
 */
export function ToastCard({
  tone,
  title,
  description,
  action,
  icon,
  dismissible = true,
  onDismiss,
  ...customization
}: ToastCardProps) {
  const { messages, icons } = useKit();
  // `icon` troca o do tom e `false` o tira; o neutro não tem ícone próprio.
  const tonalIcon =
    tone === "loading" ? (
      <KitIcon name="loading" className="animate-spin motion-reduce:animate-none" />
    ) : tone === "neutral" ? undefined : (
      icons[tone]
    );
  const shownIcon = icon === false ? undefined : (icon ?? tonalIcon);
  // Dentro do `Toaster` o cartão lê os padrões da chave `Toast`.
  const { className, classNames } = useKitDefaults("Toast", customization);
  return (
    // Atrás na pilha recolhida, o sonner dá ao toast a altura do da frente: o
    // cartão a acompanha (`h-full`), corta o excesso e apaga o conteúdo, para
    // só a borda espiar atrás do toast da frente.
    <div
      className={cn(
        // `font-sans`: o host do sonner fixa a fonte do sistema.
        "flex h-full w-full items-start gap-3 rounded-xl border border-border bg-popover p-4 font-sans text-ui text-popover-foreground shadow-lg",
        // Some atrás da pilha na duração rápida com a curva de saída; volta à
        // frente na base com a de entrada.
        "*:transition-opacity *:duration-(--duration-base) *:ease-enter",
        "group-data-[expanded=false]/toast:group-data-[front=false]/toast:*:duration-(--duration-fast) group-data-[expanded=false]/toast:group-data-[front=false]/toast:*:ease-exit",
        "group-data-[expanded=false]/toast:group-data-[front=false]/toast:overflow-hidden group-data-[expanded=false]/toast:group-data-[front=false]/toast:*:opacity-0",
        className,
      )}
    >
      {/* O ícone do tom vem dos `icons` do kit (as chaves têm o nome do tom);
          o de carregando gira. */}
      {shownIcon && (
        <IconSlot className={cn("h-5", toneIconClasses[tone], classNames?.icon)}>
          {shownIcon}
        </IconSlot>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className={cn("font-semibold break-words", classNames?.title)}>{title}</div>
        {description && (
          <div className={cn("break-words text-muted-foreground", classNames?.description)}>
            {description}
          </div>
        )}
        {action && action.show !== false && (
          <div className="mt-1">
            {/* Nos dois ramos (clique e link), a ação roda `onSelect` e dispensa. */}
            <ActionButton
              variant="outlined"
              color="neutral"
              size="sm"
              className={classNames?.action}
              action={{
                ...action,
                onSelect: () => {
                  action.onSelect?.();
                  onDismiss("action");
                },
              }}
            />
          </div>
        )}
      </div>
      {/* A margem negativa encaixa o alvo de toque (44px no celular) no
          respiro do toast, sem aumentar a altura dele. */}
      {dismissible && (
        <Button
          variant="text"
          color="neutral"
          size="icon"
          aria-label={messages.closeNotification}
          className={cn("-my-3 -me-3 sm:-my-2 sm:-me-2", classNames?.close)}
          onClick={() => onDismiss("dismiss")}
        >
          {icons.close}
        </Button>
      )}
    </div>
  );
}

function show(tone: ToastTone, title: ReactNode, options: ToastOptions = {}): ToastId {
  const {
    id,
    description,
    action,
    duration,
    icon,
    dismissible = true,
    onClose,
    className,
    classNames,
  } = options;
  // A checagem espera um tick: o host do app pode montar depois dos filhos
  // (um `toast()` no efeito de um filho), e o toast aparece assim mesmo.
  setTimeout(() => {
    if (!hasToasterHost()) {
      warnOnce(
        "toast: nenhum Toaster montado. Monte o KitProvider na raiz do app ou um <Toaster />.",
      );
    }
  }, 0);
  // Cada toast avisa a saída uma vez: o clique na ação marca `"action"` antes
  // de dispensar, e o `onDismiss` do sonner que vem depois já não conta.
  let closed = false;
  const close = (reason: ToastCloseReason) => {
    if (closed) return;
    closed = true;
    onClose?.(reason);
  };
  const data = {
    // `duration` vai sempre presente: ao trocar o toast de mesmo id (carregando
    // → sucesso), um valor ausente herdaria o `Infinity` do carregando. Com
    // ação, o tempo é maior; sem, `undefined` cai no padrão do `Toaster`.
    duration:
      duration ??
      (action && action.show !== false
        ? Math.max(toasterHostDuration() ?? 0, ACTION_DURATION)
        : undefined),
    dismissible,
    onAutoClose: () => close("timeout"),
    onDismiss: () => close("dismiss"),
  };
  return sonnerToast.custom(
    (toastId) => (
      <ToastCard
        onDismiss={(reason) => {
          close(reason);
          sonnerToast.dismiss(toastId);
        }}
        tone={tone}
        title={title}
        description={description}
        action={action}
        icon={icon}
        dismissible={dismissible}
        className={className}
        classNames={classNames}
      />
    ),
    // O `id` só vai quando existe: uma chave `id: undefined` sobrescreveria o
    // id que o sonner gerou, e fechar, ação e promessa perderiam o toast.
    id === undefined ? data : { ...data, id },
  );
}

/** Texto genérico de erro, lido das mensagens do kit na hora de desenhar. */
function FallbackErrorTitle() {
  const { messages } = useKit();
  return messages.toastFallbackError;
}

function resolveMessage<V>(message: ReactNode | ((value: V) => ReactNode), value: V): ReactNode {
  return typeof message === "function" ? message(value) : message;
}

/** A API do `toast`: chamável (aviso neutro) e com um método por tom. */
export interface ToastApi {
  /** Aviso neutro, sem ícone: "Pedido arquivado". */
  (title: ReactNode, options?: ToastOptions): ToastId;
  success: (title: ReactNode, options?: ToastOptions) => ToastId;
  info: (title: ReactNode, options?: ToastOptions) => ToastId;
  warning: (title: ReactNode, options?: ToastOptions) => ToastId;
  error: (title: ReactNode, options?: ToastOptions) => ToastId;
  /**
   * Carregando sem promessa: fica na tela até um toast de mesmo `id` o
   * trocar (`toast.success("Pronto", { id })`) ou o `toast.dismiss(id)`.
   */
  loading: (title: ReactNode, options?: ToastOptions) => ToastId;
  promise: <T>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<T>,
    options?: Omit<ToastOptions, "duration">,
  ) => Promise<T>;
  /** Dispensa o toast do id; sem id, todos. */
  dismiss: (id?: ToastId) => string | number;
}

/**
 * Notificação passageira. Cada tom tem ícone e texto (a cor nunca é a única
 * pista; o neutro é só texto); o fechar fica visível (salvo `dismissible: false`), além do gesto de
 * arrastar para o lado. O `KitProvider` da raiz já monta o host; sem ele,
 * monte um `<Toaster />` uma vez.
 *
 * Cada chamada aceita `className` (o cartão) e `classNames` (as partes em
 * `toastParts`); somam aos padrões da chave `Toast` do `KitDefaults`.
 *
 * @example
 * toast("Pedido arquivado", { action: { label: "Desfazer", onSelect: undo } });
 */
export const toast: ToastApi = Object.assign(
  (title: ReactNode, options?: ToastOptions) => show("neutral", title, options),
  {
    success: (title: ReactNode, options?: ToastOptions) => show("success", title, options),
    info: (title: ReactNode, options?: ToastOptions) => show("info", title, options),
    warning: (title: ReactNode, options?: ToastOptions) => show("warning", title, options),
    error: (title: ReactNode, options?: ToastOptions) => show("danger", title, options),
    loading: (title: ReactNode, options: ToastOptions = {}) =>
      show("loading", title, { ...options, duration: options.duration ?? Infinity }),
    /**
     * Um toast só acompanha a promessa: fica em carregando até ela terminar e
     * então vira o de sucesso ou o de erro. Devolve a própria promessa, para
     * quem chama seguir com o resultado (ou tratar a falha).
     *
     * `description` vale nas três fases; `action` aparece só no sucesso (no
     * carregando ainda não há resultado e, no erro, a ação ligada ao resultado
     * não faz sentido).
     *
     * Dispensar o carregando antes de a promessa terminar não a cancela: quando
     * ela termina, o resultado volta como um toast novo. Se `success` ou `error`
     * (a função) lançar, o toast vira o de erro: o de sucesso cai no `error` com
     * o que foi lançado, e o `error` que lança cai num texto genérico do kit.
     */
    promise<T>(
      promise: Promise<T>,
      messages: ToastPromiseMessages<T>,
      options: Omit<ToastOptions, "duration"> = {},
    ): Promise<T> {
      // `onClose` e `icon` ficam só nas fases finais: o carregando tem o giro
      // próprio e o `onClose` vale uma vez, no toast que fica (Decisão 15).
      const { action, onClose, icon, ...phaseOptions } = options;
      const id = show("loading", messages.loading, { ...phaseOptions, duration: Infinity });
      // A mensagem que lança não pode deixar o toast preso em carregando nem
      // virar rejeição solta: a de sucesso cai no erro com o que ela lançou, e a
      // de erro cai no texto genérico do kit.
      const showError = (reason: unknown) => {
        let title: ReactNode;
        try {
          title = resolveMessage(messages.error, reason);
        } catch {
          title = <FallbackErrorTitle />;
        }
        show("danger", title, { ...phaseOptions, icon, onClose, id, duration: undefined });
      };
      promise.then((value) => {
        let title: ReactNode;
        try {
          title = resolveMessage(messages.success, value);
        } catch (error) {
          showError(error);
          return;
        }
        show("success", title, { ...phaseOptions, icon, onClose, action, id, duration: undefined });
      }, showError);
      return promise;
    },
    /** Dispensa o toast do id; sem id, todos. */
    dismiss: (id?: ToastId) => sonnerToast.dismiss(id),
  },
);

export type { ToastPosition, ToasterProps } from "../../../lib/toaster-host";

/**
 * Host dos toasts, com as cores dos tokens. O `KitProvider` já monta um na
 * raiz (configure-o por `toaster`); monte este só com `toaster={false}` no
 * provider, ou fora dele. Dentro de um provider que já monta o dele, não
 * desenha nada e avisa no console. Segue o tema do `KitProvider`
 * (`useTheme`); a prop `theme` fixa outro. `position` aceita valor por
 * breakpoint e `offset` conta a partir da borda livre, já acima da casca.
 */
export function Toaster(props: ToasterProps) {
  // O primitivo cala e avisa quando o provider já monta o host.
  return <ToasterHost {...props} />;
}
