# AvatarSlotProps

As subpeças do Avatar, para o `slotProps`.

```tsx
import type { AvatarSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface AvatarSlotProps {
  /** O `<img>` da foto (`loading`, `crossOrigin`, `referrerPolicy`, `ref`…). */
  image: Omit<ComponentProps<"img">, "src" | "srcSet" | "sizes" | "alt">;
}
```

## Usado em

- [Avatar](https://geminexus.github.io/Reactify/api/Avatar.md): `slotProps`

## Citado pelos tipos

[AvatarProps](https://geminexus.github.io/Reactify/api/tipos/AvatarProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AvatarSlotProps.json](https://geminexus.github.io/Reactify/api/types/AvatarSlotProps.json).
