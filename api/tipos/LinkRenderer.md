# LinkRenderer

Desenha um link com o router do app (o kit não conhece rotas). Espalhar
`props` no elemento é obrigatório: elas trazem a classe, o `aria-current`
(página aberta), o `aria-label` (item recolhido, só ícone) e o
`data-testid`; sem elas o link perde estado, nome acessível e o gancho de
teste. Devolva um elemento só (o `<Link>` do router, um `<a>`): menus e
trilhas o usam como `render` e juntam nele os próprios atributos.

```tsx
import type { LinkRenderer } from "@geminexus/reactify";
```

## Definição

```ts
type LinkRenderer = (
  href: string,
  children: ReactNode,
  props: LinkRenderProps,
) => ReactElement;
```

Tipos do kit citados: [LinkRenderProps](https://geminexus.github.io/Reactify/api/tipos/LinkRenderProps.md).

## Usado em

- [KitProvider](https://geminexus.github.io/Reactify/api/KitProvider.md): `linkRenderer`

## Citado pelos tipos

[KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/LinkRenderer.json](https://geminexus.github.io/Reactify/api/types/LinkRenderer.json).
