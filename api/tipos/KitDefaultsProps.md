# KitDefaultsProps

```tsx
import type { KitDefaultsProps } from "@geminexus/reactify";
```

## Definição

```ts
interface KitDefaultsProps {
  /**
   * Padrões desta subárvore, por cima dos de fora (ver `KitDefaults`, o tipo).
   * Passe um objeto estável (constante de módulo ou `useMemo`): um objeto
   * novo a cada render redesenha todo componente da subárvore que lê padrões.
   */
  value: KitDefaults;
  children: ReactNode;
}
```

Tipos do kit citados: [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md).

## Citado pelos tipos

[KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitDefaultsProps.json](https://geminexus.github.io/Reactify/api/types/KitDefaultsProps.json).
