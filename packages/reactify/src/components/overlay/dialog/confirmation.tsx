import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";

import { Button, type ButtonProps } from "../../actions/button/button";
import { Alert, type AlertProps } from "../../feedback/alert/alert";
import {
  hasContent,
  mergeSlotProps,
  renderSlot,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { errorDetail } from "../../../lib/error-detail";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { withOpenOnClick, type TriggerElement } from "../../../lib/trigger";
import { useControllableState } from "../../../lib/use-controllable-state";
// Import circular (dialog → confirmation → dialog): seguro porque `Dialog` só
// é lido no render; nunca no topo do módulo.
import { Dialog, type DialogProps } from "./dialog";
import { ConfirmationSession } from "./confirmation-session";

/**
 * Os pedidos de confirmação do kit: `confirm` é o do `confirm()`; `discard`, o
 * "Descartar alterações?" do `confirmOnClose` do `Dialog`.
 */
export const confirmationKinds = ["confirm", "discard"] as const;
export type ConfirmationKind = (typeof confirmationKinds)[number];

/** As partes da confirmação que aceitam classe em `classNames` e conteúdo em `slots`. */
export const confirmationParts = [
  "title",
  "description",
  "cancel",
  "confirm",
  "confirmIcon",
  "error",
] as const;
export type ConfirmationPart = (typeof confirmationParts)[number];

/**
 * Os atributos `data-*` estáveis da confirmação (`StateAttribute`): os da
 * raiz do `Dialog` que ela é.
 */
export const confirmationStates = [
  {
    part: "root",
    attr: "data-fullscreen",
    when: "A caixa ocupa a tela inteira (o `fullscreen` da chave `Dialog` dos padrões).",
  },
  {
    part: "root",
    attr: "data-maximized",
    when: 'O sheet do celular está maximizado (`slotProps.dialog.mobile` em `"sheet"`).',
  },
  {
    part: "root",
    attr: "data-sheet-dragging",
    when: "A alça do sheet está sendo arrastada (a altura segue o ponteiro).",
  },
  {
    part: "root",
    attr: "data-refused",
    when: "Uma tentativa de fechar foi recusada (carregando) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.",
  },
] as const satisfies readonly StateAttribute<ConfirmationPart>[];

/** O que todo slot da confirmação recebe: o pedido e se ele é destrutivo. */
export interface ConfirmationVars {
  kind: ConfirmationKind;
  destructive: boolean;
}

/**
 * Conteúdo por parte da confirmação. Em `title`, `cancel` e `confirm`, que dão
 * o nome acessível, "sem conteúdo" não vale: slot que desenha vazio (`null`,
 * `false`, `""`) cai no texto padrão. Em `description` e `confirmIcon`, `null`
 * tira a parte.
 */
export type ConfirmationSlots = Slots<Record<ConfirmationPart, ConfirmationVars>>;

/**
 * As subpeças do kit que a `Confirmation` desenha, para o `slotProps`. Somam
 * ao que a peça passa e aos padrões (chave `Confirmation`); a instância vence.
 */
export interface ConfirmationSlotProps {
  /**
   * O `Dialog` da caixa: `size` (padrão `"sm"`), `mobile` (padrão
   * `"dialog"`), `className` e `classNames`. O `className` soma ao da
   * `Confirmation`, e o `classNames` às partes `title` e `description` dela.
   */
  dialog: Pick<DialogProps, "size" | "mobile" | "className" | "classNames">;
  /**
   * O botão de confirmar: `variant` (padrão `"flat"`), `color` (padrão
   * `"primary"`, ou `"destructive"` com `destructive`) e `className`, que soma
   * ao `classNames.confirm`.
   */
  confirmButton: Pick<ButtonProps, "variant" | "color" | "className">;
  /**
   * O botão Cancelar: `variant` (padrão `"outlined"`), `color` (padrão
   * `"neutral"`) e `className`, que soma ao `classNames.cancel`.
   */
  cancelButton: Pick<ButtonProps, "variant" | "color" | "className">;
  /**
   * O `Alert` do erro (`error`): `variant`, `density` (padrão `"compact"`),
   * `className` (soma ao `classNames.error`) e `classNames`. O tom é sempre
   * o de erro.
   */
  alert: Pick<AlertProps, "variant" | "density" | "className" | "classNames">;
}

export interface ConfirmationOwnProps {
  /** Confirmação aberta (controlada). Sem ela, a confirmação guarda o próprio estado. */
  open?: boolean;
  /** Começa aberta (não controlada). Padrão `false`. */
  defaultOpen?: boolean;
  /**
   * Pedido de abrir ou fechar: o ativador, Cancelar, Esc, clique fora, o X e o
   * fim do `onConfirm` (`false`).
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Elemento que abre a confirmação (um `Button`); o `onClick` dele roda antes
   * e, com `preventDefault`, ela não abre. Sem `open`, `defaultOpen` nem
   * `trigger`, a confirmação nunca abre.
   */
  trigger?: TriggerElement;
  /** Qual pedido do kit ela atende; chega aos slots em `vars.kind`. Padrão: `confirm`. */
  kind?: ConfirmationKind;
  /** Pergunta; é o nome acessível do `alertdialog`. */
  title: string;
  /** Frase de apoio sob a pergunta. */
  description?: string;
  /** Verbo do que acontece ("Excluir fatura"), nunca "OK". */
  confirmLabel: string;
  /** Rótulo de quem desiste. Padrão: o `cancel` das mensagens do kit. */
  cancelLabel?: string;
  /** Apaga ou interrompe: botão destrutivo, com o ícone `icons.delete`. Padrão: `false`. */
  destructive?: boolean;
  /**
   * A ação de confirmar está em andamento: o botão de confirmar carrega (o
   * rótulo não muda), e Cancelar, o X, o Esc e o clique fora não fecham. O
   * `onConfirm` em `Promise` liga o carregando sozinho.
   */
  loading?: boolean;
  /**
   * A ação falhou: um aviso `danger` abaixo da descrição, com o título
   * `actionFailed` das mensagens e este conteúdo como detalhe (`true` mostra
   * só o título). Os botões seguem ativos, para tentar de novo. Quando
   * passado, vence o erro do `onConfirm` em `Promise`.
   */
  error?: ReactNode;
  /**
   * Clique no botão de confirmar. Depois dele, a confirmação fecha (no não
   * controlado) ou chama `onOpenChange(false)`. Em `Promise`, espera
   * carregando: resolver fecha; rejeitar mantém aberta com o erro
   * (`messages.actionFailed` e o detalhe do servidor, `errorDetail`), para
   * tentar de novo.
   */
  onConfirm: () => void | Promise<unknown>;
  /** Classes extras no popup (a caixa), como o `className` do `Dialog`. */
  className?: string;
  /** Classes por parte (`confirmationParts`). */
  classNames?: ClassNames<ConfirmationPart>;
  /** Conteúdo por parte (`confirmationParts`); ver `Confirmation`. */
  slots?: ConfirmationSlots;
  /**
   * Props das subpeças do kit (`ConfirmationSlotProps`): `dialog`,
   * `confirmButton`, `cancelButton` e `alert`. Aceita padrão pelo
   * `KitDefaults` (chave `Confirmation`).
   *
   * @example
   * <Confirmation title="Arquivar o pedido?" confirmLabel="Arquivar" onConfirm={archive}
   *   slotProps={{ confirmButton: { variant: "tonal" } }} />
   */
  slotProps?: SlotProps<ConfirmationSlotProps>;
}

/**
 * As props da `Confirmation`: as próprias e as nativas de `div`, que vão ao
 * popup da caixa (a raiz), com a `ref`.
 */
export interface ConfirmationProps
  extends
    Omit<
      ComponentPropsWithRef<"div">,
      keyof ConfirmationOwnProps | "children" | "role" | "onSubmit"
    >,
    ConfirmationOwnProps {}

/**
 * A confirmação do kit: um `Dialog` com papel `alertdialog`, caixa centrada
 * também no celular, Cancelar e o botão de confirmar. É a mesma peça no
 * `confirm()` (`kind="confirm"`) e no "Descartar alterações?" do
 * `confirmOnClose` (`kind="discard"`, destrutiva, com os textos das
 * `messages`).
 *
 * Partes (`confirmationParts`), com classe e slot:
 * - `title` e `description`: o slot troca o conteúdo dentro do título e da
 *   descrição do `Dialog`; o título continua nomeando o `alertdialog`;
 * - `cancel` e `confirm`: o slot troca o conteúdo dentro do botão, que
 *   continua com o clique e o foco do kit; a classe vai no botão;
 * - `confirmIcon`: o ícone do botão de confirmar. O padrão é `icons.delete`
 *   só quando `destructive`; o slot vale também num pedido não destrutivo;
 * - `error`: o detalhe dentro do aviso de erro (`error`); `null` deixa só o
 *   título.
 *
 * Os slots em função recebem `{ kind, destructive }` e o `renderDefault`.
 *
 * Subpeças (`slotProps`): `dialog` (a caixa), `confirmButton`, `cancelButton`
 * e `alert` (o erro). O caminho curto `classNames.confirm`, `cancel` e
 * `error` continua e soma ao `className` da subpeça. Props nativas e a `ref`
 * vão ao popup da caixa.
 *
 * Padrões: a chave `Confirmation` do `KitProvider.defaults` e do
 * `KitDefaults` vale para as duas. O host do `confirm()` só existe no
 * `KitProvider` da raiz: para ele, os padrões precisam estar nesse provider
 * (ou ir na própria chamada, em `ConfirmOptions`). O "Descartar" é desenhado
 * dentro da árvore do `Dialog`: um `KitDefaults` em volta dele o customiza só
 * ali. Como é um `Dialog`, a chave `Dialog` dos padrões também chega nela.
 *
 * Abre pelo `trigger` (não controlada) ou por `open`/`onOpenChange`. O
 * `onConfirm` em `Promise` deixa a caixa carregando; resolver fecha, e
 * rejeitar mostra o erro e deixa tentar de novo.
 *
 * @example
 * <Confirmation
 *   trigger={<Button>Excluir</Button>}
 *   title="Excluir a fatura?"
 *   confirmLabel="Excluir fatura"
 *   destructive
 *   onConfirm={() => api.deleteInvoice(id)}
 * />
 *
 * @example
 * // Avançado: botão tonal e caixa média, sem trocar o comportamento.
 * <Confirmation
 *   trigger={<Button>Cancelar pedido</Button>}
 *   title="Cancelar o pedido?"
 *   confirmLabel="Cancelar pedido"
 *   destructive
 *   onConfirm={cancelOrder}
 *   slotProps={{ confirmButton: { variant: "tonal" }, dialog: { size: "md" } }}
 * />
 */
export function Confirmation(allProps: ConfirmationProps): ReactElement {
  const {
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    trigger,
    kind = "confirm",
    title,
    description,
    confirmLabel,
    cancelLabel: cancelLabelProp,
    destructive = false,
    loading: givenLoading = false,
    error: givenError,
    onConfirm,
    className,
    classNames,
    slots,
    slotProps,
    ...rootProps
  } = useKitDefaults("Confirmation", allProps);
  if (givenOpen === undefined && defaultOpen === undefined && !trigger) {
    warnOnce(
      "Confirmation: sem `open`, `defaultOpen` nem `trigger`, a confirmação nunca abre. Passe `trigger={<Button>...</Button>}` (ou `open` com `onOpenChange`).",
    );
  }
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "Confirmation.open",
  });
  const run = useConfirmRun(open, setOpen);
  const loading = givenLoading || run.running;
  const error = givenError !== undefined ? givenError : run.failure;
  const { icons, messages } = useKit();
  const cancelLabel = cancelLabelProp ?? messages.cancel;
  const vars: ConfirmationVars = { kind, destructive };
  // Título e botões dão o nome acessível: slot que desenha vazio cai no texto padrão.
  const named = (slot: ConfirmationSlots["title"], text: string): ReactNode => {
    const content = renderSlot(slot, vars, () => text);
    return hasContent(content) ? content : text;
  };
  const icon = renderSlot(slots?.confirmIcon, vars, () => (destructive ? icons.delete : null));
  const hasError = error !== undefined && error !== null && error !== false;
  const errorContent: ReactNode = renderSlot(slots?.error, vars, () =>
    error === true ? null : error,
  );
  const descriptionContent: ReactNode =
    description === undefined && slots?.description === undefined
      ? undefined
      : renderSlot(slots?.description, vars, () => description);

  return (
    <>
      {trigger && withOpenOnClick(trigger, () => setOpen(true), open)}
      <Dialog
        // A raiz é a da confirmação (o `Dialog` marcaria `dialog`); as partes de
        // dentro seguem as do `Dialog`, a subpeça.
        data-slot="confirmation"
        {...rootProps}
        {...mergeSlotProps<DialogProps>(
          {
            size: "sm",
            mobile: "dialog",
            className,
            classNames: { title: classNames?.title, description: classNames?.description },
          },
          slotProps?.dialog,
        )}
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : run.requestClose())}
        title={named(slots?.title, title)}
        description={descriptionContent}
        loading={loading}
        role="alertdialog"
        actions={
          <>
            <Button
              {...mergeSlotProps<ConfirmationSlotProps["cancelButton"]>(
                { variant: "outlined", color: "neutral", className: classNames?.cancel },
                slotProps?.cancelButton,
              )}
              disabled={loading}
              onClick={run.requestClose}
            >
              {named(slots?.cancel, cancelLabel)}
            </Button>
            <Button
              {...mergeSlotProps<ConfirmationSlotProps["confirmButton"]>(
                {
                  variant: "flat",
                  color: destructive ? "destructive" : "primary",
                  className: classNames?.confirm,
                },
                slotProps?.confirmButton,
              )}
              loading={loading}
              onClick={() => run.confirm(onConfirm)}
            >
              {hasContent(icon) && <IconSlot className={classNames?.confirmIcon}>{icon}</IconSlot>}
              {named(slots?.confirm, confirmLabel)}
            </Button>
          </>
        }
      >
        {hasError && (
          <Alert
            {...mergeSlotProps<AlertProps>(
              { density: "compact", className: classNames?.error },
              slotProps?.alert,
            )}
            tone="danger"
            title={messages.actionFailed}
          >
            {hasContent(errorContent) ? errorContent : null}
          </Alert>
        )}
      </Dialog>
    </>
  );
}

/** `onConfirm` devolveu uma `Promise` (ou outro thenable)? */
function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | undefined)?.then === "function";
}

/**
 * O ciclo do confirmar: roda o `onConfirm`; em `Promise`, fica carregando e,
 * ao resolver, pede para fechar; ao rejeitar, guarda o erro para mostrar.
 *
 * Ao fechar, o carregando e o erro ficam até a caixa sair (nada muda na
 * animação de saída). Se, depois do pedido de fechar, a caixa segue aberta
 * (o app recusou, ou trocou o conteúdo de uma caixa que continua aberta, como
 * a fila do `confirm()`), ou quando ela reabre, tudo começa limpo.
 */
function useConfirmRun(open: boolean, setOpen: (open: boolean) => void) {
  const [running, setRunning] = useState(false);
  const [failure, setFailure] = useState<ReactNode>(null);
  const [closeRequested, setCloseRequested] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  // O pedido do host do `confirm()` (interno); fora dele, sempre 0.
  const session = useContext(ConfirmationSession);
  const [seenSession, setSeenSession] = useState(session);
  // Rodada do confirmar: o desfecho de uma rodada encerrada (a caixa fechou
  // ou trocou de pedido no meio dela) não age na seguinte.
  const round = useRef(0);

  // Reabriu (inclusive fechada pelo app, sem pedido daqui), trocou de pedido
  // ou o pedido de fechar não fechou: começa limpo.
  const changedSession = session !== seenSession;
  if (open !== wasOpen || changedSession || (closeRequested && open)) {
    setWasOpen(open);
    setSeenSession(session);
    if (open || changedSession) {
      setCloseRequested(false);
      setRunning(false);
      setFailure(null);
    }
  }

  useEffect(() => {
    round.current += 1;
  }, [session]);
  useEffect(() => {
    if (!open) round.current += 1;
  }, [open]);

  const requestClose = () => {
    setCloseRequested(true);
    setOpen(false);
  };

  const fail = (reason: unknown) => {
    setRunning(false);
    setFailure(errorDetail(reason) ?? true);
  };

  const confirm = (onConfirm: () => void | Promise<unknown>) => {
    let result: void | Promise<unknown>;
    try {
      result = onConfirm();
    } catch (reason) {
      // Lançou antes de devolver a `Promise`: é uma rejeição como outra.
      return fail(reason);
    }
    if (!isPromiseLike(result)) return requestClose();
    const current = ++round.current;
    setFailure(null);
    setRunning(true);
    result.then(
      () => {
        if (round.current === current) requestClose();
      },
      (reason: unknown) => {
        if (round.current === current) fail(reason);
      },
    );
  };

  return { running, failure, requestClose, confirm };
}
