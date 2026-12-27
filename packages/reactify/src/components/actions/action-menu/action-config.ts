import type { ReactNode } from "react";

import type { ItemDomProps } from "../../../lib/customization";
import { disabledReasonText } from "../../../lib/disabled-reason";
import type { KitIcons } from "../../../lib/icons";
import { textOf } from "../../../lib/item-text";
import type { ConfirmOptions } from "../../feedback/confirm-dialog/confirm-dialog";
import type { DialogProps } from "../../overlay/dialog/dialog";

// A forma da ação e as leituras dela, sem componente: o menu, os itens, a
// barra e a paleta importam daqui sem ciclo. O `action-menu.tsx` reexporta os
// mesmos nomes (a API pública não muda).

interface ActionBase {
  /** Chave estável da ação na lista. */
  id: string;
  /**
   * Verbo do que acontece ("Duplicar", "Exportar"): o texto do item ou do
   * botão e o nome acessível. Aceita nó (`<>Exportar <Badge>novo</Badge></>`);
   * nó que não é texto pede `textValue`, usado onde o kit precisa de texto.
   */
  label: ReactNode;
  /**
   * O texto do `label` quando ele é nó: o verbo padrão do botão de confirmar
   * (`confirm` sem `confirmLabel`), a medida do recolher na `ActionBar` e a
   * busca da `CommandPalette`. Com `label` em nó, é também o nome acessível do
   * item e do botão: em `<>Exportar <Badge>novo</Badge></>` com `textValue:
   * "Exportar"`, o leitor de tela diz só "Exportar" (o selo fica fora do
   * nome). Sem ele, com `label` em nó, o kit avisa em dev onde precisa do
   * texto e o nome sai do conteúdo. Com `label` em texto, não precisa.
   *
   * @example
   * { id: "export", label: <>Exportar <Badge>novo</Badge></>, textValue: "Exportar", onSelect }
   */
  textValue?: string;
  /** Ícone (elemento de qualquer biblioteca). Ação destrutiva sem ícone recebe o de alerta. */
  icon?: ReactNode;
  /** `false` tira a ação da tela (sem permissão, sem sentido no contexto). */
  show?: boolean;
  /**
   * `true` desabilita. Um texto desabilita e explica o porquê: na barra vira
   * tooltip; no menu, uma linha abaixo do rótulo.
   */
  disabled?: boolean | string;
  /** Apaga ou interrompe: tom de erro, ícone e texto, sempre no fim do menu. */
  destructive?: boolean;
  /**
   * Em andamento: desabilita a ação e mostra o indicador (no botão da barra,
   * no lugar do ícone no menu e na paleta). Com `onSelect` assíncrono, o kit
   * liga sozinho enquanto a promessa não termina.
   */
  loading?: boolean;
  /**
   * Aviso de sucesso (toast) quando o `onSelect` termina bem; com `onSelect`
   * assíncrono, quando a promessa resolve. Só em ação sem `href` nem `dialog`.
   *
   * @example
   * { id: "archive", label: "Arquivar", onSelect: () => api.archive(id), successMessage: "Pedido arquivado" }
   */
  successMessage?: ReactNode;
  /**
   * O texto do aviso de erro quando o `onSelect` assíncrono rejeita. Sem ele,
   * vale o detalhe que o erro expõe (`error.detail` ou `error.problem.detail`)
   * e, na falta, o texto genérico do kit. Em função, recebe o erro. Quem trata
   * a falha no próprio `onSelect` (com `catch`) não recebe aviso.
   */
  errorMessage?: ReactNode | ((error: unknown) => ReactNode);
  /**
   * Pede confirmação antes do `onSelect` (o `confirm()` do kit): título,
   * descrição e o verbo do botão (`confirmLabel`, que sem valor é o `label`
   * da ação). O tom destrutivo vem do `destructive` da ação. Cancelar não
   * roda nada. Só em ação sem `href` nem `dialog`.
   */
  confirm?: Omit<ConfirmOptions, "destructive" | "confirmLabel"> & { confirmLabel?: string };
  /**
   * Quando a ação vai para "Mais ações" na `ActionBar`: `auto` (o padrão)
   * recolhe se falta largura; `never` fica sempre à vista, ao lado da
   * primária; `always` fica sempre no menu. A destrutiva é sempre `always`:
   * outro valor nela é ignorado, com aviso em dev. Só a barra lê este campo;
   * no menu, na paleta e na lista, ele não muda nada.
   */
  overflow?: ActionOverflow;
  /**
   * A ordem de recolher das ações `auto` na `ActionBar`, como o `priority`
   * da coluna da `DataTable`: `1` é a mais importante e sai por último. Sem
   * `priority`, a ação recolhe antes de qualquer uma com número; empate sai
   * de trás para frente (a ordem de `actions`).
   */
  priority?: ActionPriority;
}

/** Quando a ação vai para "Mais ações" na `ActionBar` (`ActionConfig.overflow`). */
export type ActionOverflow = "never" | "auto" | "always";

/** A importância da ação ao recolher na `ActionBar`: `1` fica à vista por mais tempo. */
export type ActionPriority = 1 | 2 | 3;

/**
 * O diálogo que a ação abre (`ActionConfig.dialog`): as props do `Dialog` do
 * kit, sem as de abrir (`open`, `defaultOpen`, `trigger`), que são da ação.
 */
export type ActionDialog = Omit<DialogProps, "open" | "defaultOpen" | "trigger">;

/**
 * Uma ação descrita por configuração; a mesma forma serve ao menu, à barra e à
 * paleta de comandos. Com `href`, a ação é navegação e vira um link de verdade
 * (pelo `KitProvider`): abre em nova aba, mostra o destino e o leitor de tela
 * a anuncia como link. Com `dialog`, a ação abre um `Dialog` do kit, sem
 * estado no app.
 */
export type ActionConfig = ActionBase &
  (
    | {
        /**
         * O que a ação faz. Devolvendo uma promessa, a ação fica em andamento
         * (desabilitada, com o indicador) até ela terminar, sem `useState` no
         * app; se rejeitar, o kit avisa o erro num toast (`errorMessage`).
         *
         * @example
         * { id: "export", label: "Exportar", onSelect: () => api.export() }
         */
        // União de funções, não de retornos: `() => lista.push(x)` segue valendo.
        onSelect: (() => void) | (() => Promise<unknown>);
        href?: undefined;
        dialog?: undefined;
      }
    | {
        /** Destino da navegação. */
        href: string;
        /** Efeito extra ao seguir o link (registro, fechar um painel). */
        onSelect?: () => void;
        /** Link não pede confirmação: confirme no destino. */
        confirm?: undefined;
        /** Link não abre diálogo: o destino é outra página. */
        dialog?: undefined;
      }
    | {
        /**
         * Abre um `Dialog` do kit com estas props (título, corpo, `actions`,
         * `onSubmit`, `size`…), sem `open` nem `useState` no app, como o
         * `confirm`. O corpo e as `actions` em função recebem `{ close }`. Na
         * `ActionBar`, no `ActionMenu`, no `ContextMenu` e na `CommandPalette`,
         * o diálogo fica na própria peça (que segue montada quando o menu ou a
         * paleta fecham): lê as props atuais da ação (um `loading` do envio, um
         * `title` que muda) e o conteúdo vê o contexto do app e o `KitDefaults`
         * em volta. Fora delas (a ação do toast, do vazio, do `QueryState`),
         * cai no host do `KitProvider` da raiz, com as props da abertura e só
         * o contexto acima do provider. Só em ação sem `href`.
         *
         * @example
         * { id: "new", label: "Novo cliente", dialog: { title: "Novo cliente", children: <ClientForm /> } }
         */
        dialog: ActionDialog;
        /** Efeito extra ao abrir o diálogo (registro, pré-carga). */
        onSelect?: () => void;
        href?: undefined;
        /** O diálogo já é o passo seguinte: confirme dentro dele. */
        confirm?: undefined;
      }
  );

/** Ações que aparecem: as com `show: false` saem. */
export function visibleActions(actions: ReadonlyArray<ActionConfig>): ActionConfig[] {
  return actions.filter((action) => action.show !== false);
}

/** Motivo de uma ação desabilitada, quando `disabled` é texto não vazio. */
export function disabledReason(action: Omit<ActionConfig, "id">): string | undefined {
  return disabledReasonText(action.disabled);
}

/**
 * O texto do `label` da ação (`textOf`): ele mesmo em texto, senão o
 * `textValue`. Sem os dois, `undefined` e, com `where`, o aviso em dev de que
 * falta o `textValue`.
 */
export function actionText(
  action: Pick<ActionConfig, "label" | "textValue">,
  where: string | undefined,
): string | undefined {
  return textOf(action.label, action.textValue, where);
}

/**
 * O nome acessível próprio da ação: o `textValue` quando o `label` não é
 * texto (o selo ao lado do verbo fica fora do nome). `undefined` quando o
 * `label` já é texto, ou quando falta o `textValue` (o nome sai do conteúdo).
 */
export function actionName(action: Pick<ActionConfig, "label" | "textValue">): string | undefined {
  if (textOf(action.label, undefined, undefined) !== undefined) return undefined;
  return action.textValue;
}

/** O estado de uma ação que o `itemProps` recebe. */
export interface ActionItemState {
  /** Desabilitada (`disabled`, com ou sem motivo) ou em andamento (`loading`). */
  disabled: boolean;
}

/**
 * Props do elemento interativo de cada ação (o item do menu, o botão da
 * barra, o comando da paleta): pré-carregar o destino no hover, marcar para
 * teste, medir. O kit vence nos atributos que ele mesmo põe (`role`,
 * `aria-*` de estado, `tabIndex`, `data-*` dos `States`); `className` e
 * `style` somam; os eventos encadeiam, o do kit primeiro (o `onSelect` e a
 * confirmação rodam antes do seu `onClick`). Na ação com `href`, as props
 * chegam ao `linkRenderer`.
 *
 * @example
 * itemProps={(action) => ({ "data-testid": `acao-${action.id}` })}
 */
export type ActionItemPropsFn = (
  action: ActionConfig,
  state: ActionItemState,
) => ItemDomProps | undefined;

/** O estado do `itemProps` de uma ação: desabilitada também em andamento. */
export function actionItemState(
  action: Pick<ActionConfig, "disabled" | "loading">,
): ActionItemState {
  return { disabled: Boolean(action.disabled) || action.loading === true };
}

/** Ícone a desenhar: a destrutiva nunca fica só no texto (ganha o `warning` do kit). */
export function actionIcon(action: Omit<ActionConfig, "id">, icons: KitIcons): ReactNode {
  return action.icon ?? (action.destructive ? icons.warning : undefined);
}
