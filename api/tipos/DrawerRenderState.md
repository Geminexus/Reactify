# DrawerRenderState

O que `header` e `footer` recebem quando são função.

```tsx
import type { DrawerRenderState } from "@geminexus/reactify";
```

## Definição

```ts
interface DrawerRenderState {
  /** `true` só no rail recolhido (faixa de ícones); permanente, temporária e rail expandido: `false`. */
  collapsed: boolean;
}
```

## Usado em

- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `header`, `footer`

## Citado pelos tipos

[DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DrawerRenderState.json](https://geminexus.github.io/Reactify/api/types/DrawerRenderState.json).
