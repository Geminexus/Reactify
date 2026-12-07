# LinkRenderProps

O que o kit entrega ao link além do destino: a aparência e o estado.

```tsx
import type { LinkRenderProps } from "@geminexus/reactify";
```

## Definição

```ts
interface LinkRenderProps extends Omit<ComponentProps<"a">, "href" | "children" | "ref"> {
  /** `-1` quando o link não é parada de Tab (o item da paleta é quem recebe a escolha). */
  tabIndex?: number;
  /** Nome acessível quando o link não mostra texto (navegação recolhida, só ícone). */
  "aria-label"?: string;
  /** O `data-testid` que o item da config pede para o link. */
  "data-testid"?: string;
  /** Marcas de dados que o componente põe na raiz (o Chip clicável). */
  "data-slot"?: string;
  "data-variant"?: string;
  "data-color"?: string;
  /**
   * Marcas de estado que o componente põe no link (`""` quando presentes): o
   * item ativo da navegação, o desabilitado, o chip em andamento.
   */
  "data-active"?: string;
  "data-disabled"?: string;
  "data-loading"?: string;
  "data-selected"?: string;
}
```

## Citado pelos tipos

[LinkRenderer](https://geminexus.github.io/Reactify/api/tipos/LinkRenderer.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/LinkRenderProps.json](https://geminexus.github.io/Reactify/api/types/LinkRenderProps.json).
