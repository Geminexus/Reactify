# ListSlots

Os slots da `List`. `end` troca o fim da rolagem infinita inteiro; o padrão
(`renderDefault`) traz a sentinela da carga automática e o esqueleto, o erro
ou o `endLabel`. Sem chamar o `renderDefault`, não há carga automática: o
slot desenha o próprio "Carregar mais" com o `retry`. O anúncio ao leitor de
tela e a devolução do foco seguem do kit.

```tsx
import type { ListSlots } from "@geminexus/reactify";
```

## Definição

```ts
type ListSlots = Slots<{ end: ListEndSlotVars }>;
```

Tipos do kit citados: [ListEndSlotVars](https://geminexus.github.io/Reactify/api/tipos/ListEndSlotVars.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Usado em

- [List](https://geminexus.github.io/Reactify/api/List.md): `slots`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListSlots.json](https://geminexus.github.io/Reactify/api/types/ListSlots.json).
