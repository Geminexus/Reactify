# ActionBase

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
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
```

Tipos do kit citados: [ActionOverflow](https://geminexus.github.io/Reactify/api/tipos/ActionOverflow.md), [ActionPriority](https://geminexus.github.io/Reactify/api/tipos/ActionPriority.md), [ConfirmOptions](https://geminexus.github.io/Reactify/api/tipos/ConfirmOptions.md).

## Citado pelos tipos

[ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionBase.json](https://geminexus.github.io/Reactify/api/types/ActionBase.json).
