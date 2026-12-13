# CommandGroupConfig

```tsx
import type { CommandGroupConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface CommandGroupConfig {
  /** Chave estável do grupo. */
  id: string;
  /**
   * Título do grupo: texto ou nó (ícone, contagem). O grupo não entra na
   * busca, então o nó não pede `textValue`.
   */
  label: ReactNode;
  items: ReadonlyArray<CommandItemConfig>;
}
```

Tipos do kit citados: [CommandItemConfig](https://geminexus.github.io/Reactify/api/tipos/CommandItemConfig.md).

## Usado em

- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `groups`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CommandGroupConfig.json](https://geminexus.github.io/Reactify/api/types/CommandGroupConfig.json).
