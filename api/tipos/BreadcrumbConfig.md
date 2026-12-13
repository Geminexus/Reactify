# BreadcrumbConfig

```tsx
import type { BreadcrumbConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface BreadcrumbConfig {
  /**
   * O texto do nível, ou um nó (ícone, selo, texto com destaque). Com um nó,
   * passe `textValue`: ele dá o nome acessível, a dica do texto cortado e o
   * item do menu do `…`.
   */
  label: ReactNode;
  /** O texto do `label` quando ele é um nó (nome acessível e dica do corte). */
  textValue?: string;
  /**
   * Link pronto. O último item é a página atual e ignora o `href`; um nível do
   * meio sem `href` (seção sem página própria) vira texto, sem link.
   */
  href?: string;
  /**
   * Ícone antes do rótulo (elemento de qualquer biblioteca). Fica
   * dentro do link (ou da página atual), com o rótulo, no mesmo alvo de
   * clique; é decorativo: o nome acessível continua o `label`.
   */
  icon?: ReactNode;
}
```

## Usado em

- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `items`, `slots`, `slots.level`, `slots.separator`

## Citado pelos tipos

[BreadcrumbItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbItemPropsFn.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/BreadcrumbConfig.json](https://geminexus.github.io/Reactify/api/types/BreadcrumbConfig.json).
