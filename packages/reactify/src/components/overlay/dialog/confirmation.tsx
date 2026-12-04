import type { ReactElement, ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { Alert } from "../../feedback/alert/alert";
import { hasContent, renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
// Import circular (dialog → confirmation → dialog): seguro porque `Dialog` só
// é lido no render; nunca no topo do módulo.
import { Dialog } from "./dialog";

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

export interface ConfirmationProps {
  /** Confirmação aberta (controlada). */
  open: boolean;
  /** Pedido de abrir ou fechar (Cancelar, Esc, clique fora, X). */
  onOpenChange: (open: boolean) => void;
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
   * rótulo não muda), e Cancelar, o X, o Esc e o clique fora não fecham.
   */
  loading?: boolean;
  /**
   * A ação falhou: um aviso `danger` abaixo da descrição, com o título
   * `actionFailed` das mensagens e este conteúdo como detalhe (`true` mostra
   * só o título). Os botões seguem ativos, para tentar de novo.
   */
  error?: ReactNode;
  /** Clique no botão de confirmar. */
  onConfirm: () => void;
  /** Classes extras no popup (a caixa), como o `className` do `Dialog`. */
  className?: string;
  /** Classes por parte (`confirmationParts`). */
  classNames?: ClassNames<ConfirmationPart>;
  /** Conteúdo por parte (`confirmationParts`); ver `Confirmation`. */
  slots?: ConfirmationSlots;
}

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
 * Padrões: a chave `Confirmation` do `KitProvider.defaults` e do
 * `KitDefaults` vale para as duas. O host do `confirm()` só existe no
 * `KitProvider` da raiz: para ele, os padrões precisam estar nesse provider
 * (ou ir na própria chamada, em `ConfirmOptions`). O "Descartar" é desenhado
 * dentro da árvore do `Dialog`: um `KitDefaults` em volta dele o customiza só
 * ali. Como é um `Dialog`, a chave `Dialog` dos padrões também chega nela.
 */
export function Confirmation(allProps: ConfirmationProps): ReactElement {
  const {
    open,
    onOpenChange,
    kind = "confirm",
    title,
    description,
    confirmLabel,
    cancelLabel: cancelLabelProp,
    destructive = false,
    loading = false,
    error,
    onConfirm,
    className,
    classNames,
    slots,
  } = useKitDefaults("Confirmation", allProps);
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
  const errorDetail: ReactNode = renderSlot(slots?.error, vars, () =>
    error === true ? null : error,
  );
  const descriptionContent: ReactNode =
    description === undefined && slots?.description === undefined
      ? undefined
      : renderSlot(slots?.description, vars, () => description);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={named(slots?.title, title)}
      description={descriptionContent}
      size="sm"
      mobile="dialog"
      busy={loading}
      role="alertdialog"
      className={className}
      classNames={{ title: classNames?.title, description: classNames?.description }}
      actions={
        <>
          <Button
            variant="outlined"
            color="neutral"
            className={classNames?.cancel}
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            {named(slots?.cancel, cancelLabel)}
          </Button>
          <Button
            variant="flat"
            color={destructive ? "destructive" : "primary"}
            className={classNames?.confirm}
            loading={loading}
            onClick={onConfirm}
          >
            {hasContent(icon) && <IconSlot className={classNames?.confirmIcon}>{icon}</IconSlot>}
            {named(slots?.confirm, confirmLabel)}
          </Button>
        </>
      }
    >
      {hasError && (
        <Alert
          tone="danger"
          density="compact"
          title={messages.actionFailed}
          className={classNames?.error}
        >
          {hasContent(errorDetail) ? errorDetail : null}
        </Alert>
      )}
    </Dialog>
  );
}
