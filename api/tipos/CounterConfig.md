# CounterConfig

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface CounterConfig {
  /**
   * Contador de caracteres sob o campo: `true` mostra quantos há; um número
   * mostra "atual/máximo". Só mostra: o limite em si é regra do schema
   * (`max`), e o campo não corta a digitação. Acima do número, o contador
   * fica `text-destructive` e leva `data-over`.
   */
  counter?: boolean | number;
}
```

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CounterConfig.json](https://geminexus.github.io/Reactify/api/types/CounterConfig.json).
