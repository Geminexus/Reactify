# PageSaveBarProps

O que a Page repassa à `SaveBar`: as props dela, sem as nativas do `div`
(fora `className`).

```tsx
import type { PageSaveBarProps } from "@geminexus/reactify";
```

## Definição

```ts
type PageSaveBarProps = Omit<SaveBarProps, keyof import("react").ClassAttributes<HTMLDivElement> | keyof import("react").HTMLAttributes<HTMLDivElement>> & Pick<SaveBarProps, "className">;
```

Tipos do kit citados: [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md).

## Usado em

- [Page](https://geminexus.github.io/Reactify/api/Page.md): `saveBar`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PageSaveBarProps.json](https://geminexus.github.io/Reactify/api/types/PageSaveBarProps.json).
