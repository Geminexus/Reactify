# UserMenuSlotProps

As subpeças do kit que o `UserMenu` desenha, para o `slotProps`.

```tsx
import type { UserMenuSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface UserMenuSlotProps {
  /**
   * A caixa do menu aberto: lado (`side`) e alinhamento (`align`) em relação
   * ao gatilho. Padrão: embaixo, alinhada ao fim; com `trigger="person"`,
   * em cima, alinhada ao início (o rodapé da barra lateral).
   */
  popup: Pick<ComponentProps<typeof DropdownMenuContent>, "side" | "align">;
  /** O `Avatar` do gatilho e do cabeçalho: `variant`, `rounded`, `ring`, `fallback`, classes. */
  avatar: Omit<AvatarProps, "name" | "src" | "size" | "color" | "href" | "alt">;
  /** A `Person` do cabeçalho do menu: `size`, `meta`, `badge`, classes. */
  header: Partial<Omit<PersonProps, "name" | "src" | "color" | "href" | "loading">>;
}
```

Tipos do kit citados: [AvatarProps](https://geminexus.github.io/Reactify/api/tipos/AvatarProps.md), [PersonProps](https://geminexus.github.io/Reactify/api/tipos/PersonProps.md).

## Usado em

- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/UserMenuSlotProps.json](https://geminexus.github.io/Reactify/api/types/UserMenuSlotProps.json).
