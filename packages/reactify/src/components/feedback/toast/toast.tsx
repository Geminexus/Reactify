import type { ReactNode } from "react";
import { toast as sonnerToast, type ToasterProps as SonnerToasterProps } from "sonner";

import { Button } from "../../actions/button/button";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import type { ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useOptionalTheme } from "../../../lib/theme";
import { cn } from "../../../lib/utils";
import { Toaster as ToasterPrimitive } from "../../../primitives/sonner";

/** Tom do toast: escolhe o ícone e a cor dele. `loading` é o estado do `toast.promise`. */
export type ToastTone = "success" | "info" | "warning" | "danger" | "loading";

export type ToastId = string | number;

/** Ação do toast: um botão ao lado do texto. Clicar roda `onClick` e dispensa o toast. */
export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Id estável: um toast novo com o mesmo id substitui o que está na tela. */
  id?: ToastId;
  /** Detalhe e próximo passo, abaixo do título. */
  description?: ReactNode;
  /** Ação rápida ligada ao que aconteceu ("Desfazer", "Ver pedido"). */
  action?: ToastAction;
  /** Tempo na tela em ms. Padrão: o do `Toaster` (4s). `Infinity` fica até dispensar. */
  duration?: number;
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
// texto apagado: andamento não é estado de sucesso nem de erro.
const toneIconClasses: Record<ToastTone, string> = {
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
  /** Chamado ao clicar no fechar e depois da ação. */
  onDismiss: () => void;
  className?: string;
  classNames?: ClassNames<ToastPart>;
}

/**
 * O cartão do toast, sem o host: o `Toaster` o desenha por `toast.*`, e as
 * stories o desenham parado, para mostrar os tons lado a lado.
 */
export function ToastCard({
  tone,
  title,
  description,
  action,
  onDismiss,
  ...customization
}: ToastCardProps) {
  const { messages, icons } = useKit();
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
      <IconSlot className={cn("h-5", toneIconClasses[tone], classNames?.icon)}>
        {tone === "loading" ? (
          <KitIcon name="loading" className="animate-spin motion-reduce:animate-none" />
        ) : (
          icons[tone]
        )}
      </IconSlot>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className={cn("font-semibold break-words", classNames?.title)}>{title}</div>
        {description && (
          <div className={cn("break-words text-muted-foreground", classNames?.description)}>
            {description}
          </div>
        )}
        {action && (
          <div className="mt-1">
            <Button
              variant="outlined"
              color="neutral"
              size="sm"
              className={classNames?.action}
              onClick={() => {
                action.onClick();
                onDismiss();
              }}
            >
              {action.label}
            </Button>
          </div>
        )}
      </div>
      {/* A margem negativa encaixa o alvo de toque (44px no celular) no
          respiro do toast, sem aumentar a altura dele. */}
      <Button
        variant="text"
        color="neutral"
        size="icon"
        aria-label={messages.closeNotification}
        className={cn("-my-3 -me-3 sm:-my-2 sm:-me-2", classNames?.close)}
        onClick={onDismiss}
      >
        {icons.close}
      </Button>
    </div>
  );
}

function show(tone: ToastTone, title: ReactNode, options: ToastOptions = {}): ToastId {
  const { id, description, action, duration, className, classNames } = options;
  return sonnerToast.custom(
    (toastId) => (
      <ToastCard
        onDismiss={() => sonnerToast.dismiss(toastId)}
        tone={tone}
        title={title}
        description={description}
        action={action}
        className={className}
        classNames={classNames}
      />
    ),
    // `duration` vai sempre presente: ao trocar o toast de mesmo id (carregando
    // → sucesso), um valor ausente herdaria o `Infinity` do carregando. O `id`
    // só vai quando existe: uma chave `id: undefined` sobrescreveria o id que
    // o sonner gerou, e fechar, ação e promessa perderiam o toast.
    id === undefined ? { duration } : { id, duration },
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

/**
 * Notificação passageira. Cada tom tem ícone e texto (a cor nunca é a única
 * pista); o fechar fica sempre visível, além do gesto de arrastar para o lado.
 * Monte um `<Toaster />` uma vez na raiz do app.
 *
 * Cada chamada aceita `className` (o cartão) e `classNames` (as partes em
 * `toastParts`); somam aos padrões da chave `Toast` do `KitDefaults`.
 */
export const toast = {
  success: (title: ReactNode, options?: ToastOptions) => show("success", title, options),
  info: (title: ReactNode, options?: ToastOptions) => show("info", title, options),
  warning: (title: ReactNode, options?: ToastOptions) => show("warning", title, options),
  error: (title: ReactNode, options?: ToastOptions) => show("danger", title, options),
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
    const { action, ...phaseOptions } = options;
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
      show("danger", title, { ...phaseOptions, id, duration: undefined });
    };
    promise.then((value) => {
      let title: ReactNode;
      try {
        title = resolveMessage(messages.success, value);
      } catch (error) {
        showError(error);
        return;
      }
      show("success", title, { ...phaseOptions, action, id, duration: undefined });
    }, showError);
    return promise;
  },
  /** Dispensa o toast do id; sem id, todos. */
  dismiss: (id?: ToastId) => sonnerToast.dismiss(id),
};

export type ToastPosition = NonNullable<SonnerToasterProps["position"]>;

export interface ToasterProps extends Omit<SonnerToasterProps, "position"> {
  /**
   * Canto da tela onde os toasts aparecem. Padrão: `bottom-right`. Abaixo de
   * 600px, o toast ocupa a largura da tela (menos a margem) e só o lado de
   * cima ou de baixo vale.
   */
  position?: ToastPosition;
}

/**
 * Host dos toasts, com as cores dos tokens. Um por app, na raiz. Segue o tema
 * do `KitProvider` (`useTheme`); a prop `theme` fixa outro.
 */
export function Toaster({ position = "bottom-right", ...props }: ToasterProps) {
  const kitTheme = useOptionalTheme()?.resolvedTheme;
  return (
    <ToasterPrimitive {...props} position={position} theme={props.theme ?? kitTheme ?? "system"} />
  );
}
