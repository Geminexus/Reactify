# PopupContentConfig

Cabeçalho e rodapé do painel de sugestões (`autocomplete`, `search`).

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface PopupContentConfig {
  /**
   * Fixo no topo do painel, acima da lista (que rola): um título, uma ação
   * ("Limpar recentes"). Com Tab, o foco vai do campo às ações dele; Esc ou
   * Shift+Tab voltam ao campo.
   */
  popupHeader?: FieldPopupContent;
  /** Fixo no pé do painel, abaixo da lista. Mesmo teclado do `popupHeader`. */
  popupFooter?: FieldPopupContent;
}
```

Tipos do kit citados: [FieldPopupContent](https://geminexus.github.io/Reactify/api/tipos/FieldPopupContent.md).

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PopupContentConfig.json](https://geminexus.github.io/Reactify/api/types/PopupContentConfig.json).
