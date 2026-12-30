# Slot

Conteúdo de uma parte (`slots`): um nó, que substitui o padrão, ou uma
função (`SlotRender`). `null` é "sem conteúdo". O kit mantém o elemento, o
papel, o rótulo e o foco em volta, salvo exceção declarada pelo componente.

```tsx
import type { Slot } from "@geminexus/reactify";
```

## Definição

```ts
type Slot<V> = ReactNode | SlotRender<V>;
```

Tipos do kit citados: [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md).

## Usado em

- [Avatar](https://geminexus.github.io/Reactify/api/Avatar.md): `fallback`
- [Image](https://geminexus.github.io/Reactify/api/Image.md): `fallback`

## Citado pelos tipos

[AvatarProps](https://geminexus.github.io/Reactify/api/tipos/AvatarProps.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/Slot.json](https://geminexus.github.io/Reactify/api/types/Slot.json).
