# PersonSlotProps

As subpeças do kit que a `Person` desenha, para o `slotProps`.

```tsx
import type { PersonSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface PersonSlotProps {
  /**
   * O `Avatar`: `variant`, `rounded` (`md` para o logo de uma empresa),
   * `ring`, `fallback`, `srcSet`, `className`, `classNames` e as do `<img>`
   * (`slotProps.image`). O nome, a foto, a cor, o tamanho e o `badge` são da
   * `Person`.
   */
  avatar: Omit<AvatarProps, "name" | "src" | "size" | "color" | "badge" | "href" | "alt">;
}
```

Tipos do kit citados: [AvatarProps](https://geminexus.github.io/Reactify/api/tipos/AvatarProps.md).

## Usado em

- [Person](https://geminexus.github.io/Reactify/api/Person.md): `slotProps`

## Citado pelos tipos

[PersonProps](https://geminexus.github.io/Reactify/api/tipos/PersonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PersonSlotProps.json](https://geminexus.github.io/Reactify/api/types/PersonSlotProps.json).
