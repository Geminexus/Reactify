import type { ReactNode } from "react";

import { disabledReasonText } from "../../../lib/disabled-reason";
import type { KitIcons } from "../../../lib/icons";
import type { ConfirmOptions } from "../../feedback/confirm-dialog/confirm-dialog";

// A forma da ação e as leituras dela, sem componente: o menu, os itens, a
// barra e a paleta importam daqui sem ciclo. O `action-menu.tsx` reexporta os
// mesmos nomes (a API pública não muda).

interface ActionBase {
  /** Chave estável da ação na lista. */
  id: string;
  /** Verbo do que acontece ("Duplicar", "Exportar"); é o nome acessível. */
  label: string;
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
  /** Em andamento: desabilita a ação e, na barra, mostra o indicador no botão. */
  loading?: boolean;
  /**
   * Pede confirmação antes do `onSelect` (o `confirm()` do kit): título,
   * descrição e o verbo do botão (`confirmLabel`, que sem valor é o `label`
   * da ação). O tom destrutivo vem do `destructive` da ação. Cancelar não
   * roda nada. Só em ação sem `href`.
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
 * Uma ação descrita por configuração; a mesma forma serve ao menu, à barra e à
 * paleta de comandos. Com `href`, a ação é navegação e vira um link de verdade
 * (pelo `KitProvider`): abre em nova aba, mostra o destino e o leitor de tela
 * a anuncia como link.
 */
export type ActionConfig = ActionBase &
  (
    | { onSelect: () => void; href?: undefined }
    | {
        /** Destino da navegação. */
        href: string;
        /** Efeito extra ao seguir o link (registro, fechar um painel). */
        onSelect?: () => void;
        /** Link não pede confirmação: confirme no destino. */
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

/** Ícone a desenhar: a destrutiva nunca fica só no texto (ganha o `warning` do kit). */
export function actionIcon(action: Omit<ActionConfig, "id">, icons: KitIcons): ReactNode {
  return action.icon ?? (action.destructive ? icons.warning : undefined);
}
