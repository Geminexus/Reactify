# KitPreferencesConfig

Como o kit lê e grava as preferências da pessoa: chave de armazenamento, padrões, forma controlada e aviso de mudança.

```tsx
import type { KitPreferencesConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface KitPreferencesConfig {
  /** Chave do `localStorage` (padrão `"kit"`); `null` não grava nada. */
  storageKey?: string | null;
  /** Valores de quem ainda não escolheu. */
  defaults?: Partial<KitPreferences>;
  /** Forma controlada (use com `storageKey: null`). */
  value?: Partial<KitPreferences>;
  /** Chamada a cada mudança de preferência. */
  onChange?: (preferences: KitPreferences) => void;
}
```

Tipos do kit citados: [KitPreferences](https://geminexus.github.io/Reactify/api/tipos/KitPreferences.md).

## Usado em

- [KitProvider](https://geminexus.github.io/Reactify/api/KitProvider.md): `preferences`

## Citado pelos tipos

[KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md), [KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitPreferencesConfig.json](https://geminexus.github.io/Reactify/api/types/KitPreferencesConfig.json).
