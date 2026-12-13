# TabsProps

As props das Tabs: as próprias mais as nativas da raiz (`id`, `data-*`,
eventos, `ref`), que chegam ao elemento raiz.

```tsx
import type { TabsProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TabsProps
  extends TabsOwnProps, Omit<ComponentPropsWithRef<"div">, keyof TabsOwnProps | "children"> {}
```

Tipos do kit citados: [TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md).

## Usado em

- [Page](https://geminexus.github.io/Reactify/api/Page.md): `tabs`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TabsProps.json](https://geminexus.github.io/Reactify/api/types/TabsProps.json).
