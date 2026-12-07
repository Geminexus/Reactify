# MaskPattern

Máscara de um campo de texto: um preset, um padrão (`#` dígito, `A` letra,
`X` qualquer caractere; o resto é fixo) ou uma função que recebe o texto
digitado e devolve o padrão a aplicar (máscara que muda com o tamanho).
O `string & {}` mantém a sugestão dos presets no editor sem fechar o padrão
livre.

```tsx
import type { MaskPattern } from "@geminexus/reactify";
```

## Definição

```ts
type MaskPattern = MaskPreset | (string & {}) | ((value: string) => string);
```

Tipos do kit citados: [MaskPreset](https://geminexus.github.io/Reactify/api/tipos/MaskPreset.md).

## Usado em

- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `mask`

## Citado pelos tipos

[MaskConfig](https://geminexus.github.io/Reactify/api/tipos/MaskConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/MaskPattern.json](https://geminexus.github.io/Reactify/api/types/MaskPattern.json).
