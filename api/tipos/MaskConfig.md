# MaskConfig

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface MaskConfig {
  /**
   * Máscara da digitação: um preset (`cpf`, `cnpj`, `phone` com 10 ou 11
   * dígitos, `cep`), um padrão (`#` dígito, `A` letra, `X` qualquer; o resto é
   * fixo, como em `"AAA-####"`) ou uma função que recebe o texto digitado e
   * devolve o padrão. O `cnpj` aceita letras nas 12 primeiras posições (CNPJ
   * alfanumérico), sempre maiúsculas. O campo sempre mostra o valor mascarado.
   */
  mask?: MaskPattern;
  /**
   * `true` guarda o valor com a máscara ("123.456.789-01"); o padrão guarda só
   * o que foi digitado nos tokens ("12345678901").
   */
  preserveMask?: boolean;
}
```

Tipos do kit citados: [MaskPattern](https://geminexus.github.io/Reactify/api/tipos/MaskPattern.md).

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/MaskConfig.json](https://geminexus.github.io/Reactify/api/types/MaskConfig.json).
