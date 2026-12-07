# ClearableConfig

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ClearableConfig {
  /**
   * Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há
   * valor (e o campo não é `readonly`). Limpa pelo formulário (validação e
   * estado de alterado acompanham) e devolve o foco ao controle. O padrão do
   * app vem da chave `Field` do `KitDefaults` (`clearable`); a config do
   * campo vence, inclusive com `false`.
   */
  clearable?: boolean;
}
```

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ClearableConfig.json](https://geminexus.github.io/Reactify/api/types/ClearableConfig.json).
