# UserMenuSection

Um grupo de ações do `UserMenu`, com título opcional (as organizações, a ajuda).

```tsx
import type { UserMenuSection } from "@geminexus/reactify";
```

## Definição

```ts
interface UserMenuSection {
  /** Chave estável da seção. */
  id: string;
  /** Título do grupo ("Organizações"); sem ele, o grupo só se separa por um fio. */
  label?: ReactNode;
  /** As ações do grupo, na forma de toda ação do kit. */
  actions: ReadonlyArray<ActionConfig>;
}
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md).

## Usado em

- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `sections`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/UserMenuSection.json](https://geminexus.github.io/Reactify/api/types/UserMenuSection.json).
