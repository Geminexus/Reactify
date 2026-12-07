# ActionBase

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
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
```

Tipos do kit citados: [ActionOverflow](https://geminexus.github.io/Reactify/api/tipos/ActionOverflow.md), [ActionPriority](https://geminexus.github.io/Reactify/api/tipos/ActionPriority.md), [ConfirmOptions](https://geminexus.github.io/Reactify/api/tipos/ConfirmOptions.md).

## Citado pelos tipos

[ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionBase.json](https://geminexus.github.io/Reactify/api/types/ActionBase.json).
