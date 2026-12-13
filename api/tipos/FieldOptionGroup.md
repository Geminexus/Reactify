# FieldOptionGroup

Cabeçalho de grupo em nó (ícone, selo, ênfase): o `label` desenha e o
`textValue` é o nome do grupo para o leitor de tela e a chave que junta as
opções (as do mesmo `textValue` ficam no mesmo grupo). Declare uma vez e
repita o objeto nas opções.

```tsx
import type { FieldOptionGroup } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldOptionGroup {
  label: ReactNode;
  textValue: string;
}
```

## Citado pelos tipos

[FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md), [SearchItem](https://geminexus.github.io/Reactify/api/tipos/SearchItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOptionGroup.json](https://geminexus.github.io/Reactify/api/types/FieldOptionGroup.json).
