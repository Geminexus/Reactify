# AffixConfig

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface AffixConfig {
  /**
   * Texto fixo antes do valor, dentro da moldura (`R$`, `https://`). Não faz
   * parte do valor; entra na descrição acessível do controle.
   */
  prefix?: ReactNode;
  /** Texto fixo depois do valor (`kg`, `%`), com as mesmas regras do `prefix`. */
  suffix?: ReactNode;
}
```

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AffixConfig.json](https://geminexus.github.io/Reactify/api/types/AffixConfig.json).
