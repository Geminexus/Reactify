# ToasterProps

```tsx
import type { ToasterProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ToasterProps extends Omit<SonnerToasterProps, "position"> {
  /**
   * Canto da tela onde os toasts aparecem. Padrão: `bottom-right`. Abaixo de
   * 600px, o toast ocupa a largura da tela (menos a margem) e só o lado de
   * cima ou de baixo vale.
   */
  position?: ToastPosition;
}
```

Tipos do kit citados: [ToastPosition](https://geminexus.github.io/Reactify/api/tipos/ToastPosition.md).

## Usado em

- [KitProvider](https://geminexus.github.io/Reactify/api/KitProvider.md): `toaster`

## Citado pelos tipos

[KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md), [KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ToasterProps.json](https://geminexus.github.io/Reactify/api/types/ToasterProps.json).
