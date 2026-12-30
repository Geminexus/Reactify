# ContainerScopeProps

As props das peças que são contêiner de breakpoint (os painéis do
`SplitLayout` e `Drawer`): o conteúdo delas segue a largura da peça, não a
da tela. O `Card` e o `Dialog` aceitam os mesmos dois valores, mas são
contêiner só por opt-in (padrão da tela ou do escopo de fora).

```tsx
import type { ContainerScopeProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ContainerScopeProps {
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * `"container"` (o padrão aqui) é a largura desta peça: o elemento ganha
   * `@container`, e as variantes `@kit-md:` do conteúdo a consultam;
   * `"screen"` faz o conteúdo seguir a tela, como fora dela. O `mobile` segue
   * sempre a tela. O `hide` da própria peça segue o escopo de fora.
   */
  breakpointsOf?: "screen" | "container";
}
```

## Citado pelos tipos

[DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ContainerScopeProps.json](https://geminexus.github.io/Reactify/api/types/ContainerScopeProps.json).
