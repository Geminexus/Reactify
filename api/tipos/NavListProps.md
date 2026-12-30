# NavListProps

```tsx
import type { NavListProps } from "@geminexus/reactify";
```

## Definição

```ts
interface NavListProps
  extends Omit<ComponentPropsWithRef<"nav">, "children">, KitCommonProps {
  /** As seções e os itens (`NavConfig`). */
  nav: NavConfig;
  /**
   * `id` do item da página aberta; o grupo que o contém fica marcado. Sem
   * ele, vale o item cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /**
   * Como o grupo abre os filhos: menu ao lado (`flyout`) ou painel embaixo
   * (`accordion`, o padrão). Sem a prop, vale o da chave `NavList` dos padrões.
   */
  submenu?: "flyout" | "accordion";
  /**
   * Rail recolhido: só os ícones. O rótulo vira o nome acessível do link (e
   * dica no hover e no foco), com a contagem do `badge` (ou, sem ela, do
   * `count`) quando passa de zero (`navItemWithCount`, `navItemTotal`), e o grupo abre sempre como flyout, com o rótulo
   * dele no topo.
   */
  collapsed?: boolean;
  /** Nome acessível do `<nav>`. Sem ele, o `mainNavigation` das mensagens. */
  label?: string;
  /** Classes extras da raiz (o `<nav>`); somam às do kit e às da parte `nav`. */
  className?: string;
  /**
   * Classes por parte (`navListParts`); somam às do kit. Cada parte aceita
   * texto ou função do estado (`NavListClassState`):
   * `{ item: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<NavListPart, NavListClassState>;
  /**
   * Props do elemento interativo de cada item (o link, o botão do grupo ou da
   * ação, o item do flyout): pré-carregar a rota no hover, marcar para teste.
   * Recebe o item e o estado (`active`, `disabled`, `level`). Ver `NavItemPropsFn`.
   *
   * @example
   * itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })}
   */
  itemProps?: NavItemPropsFn;
  /**
   * Troca o `icon` pelo `activeIcon` no item ativo (ver `NavItemIcons`).
   * `false` mantém o ícone normal. Padrão: `true`; sem a prop, vale o da
   * chave `NavList` dos padrões.
   *
   * @example
   * <NavList nav={nav} activeIcon={false} />
   */
  activeIcon?: boolean;
  /**
   * Raio dos itens (o fundo do ativo e do hover). Sem a prop, vale o da chave
   * `NavList` dos padrões e, depois, `sm`. O flyout em portal segue o padrão.
   *
   * @example
   * <NavList nav={nav} itemRounded="full" />
   */
  itemRounded?: KitRounded;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md), [NavListClassState](https://geminexus.github.io/Reactify/api/tipos/NavListClassState.md), [NavListPart](https://geminexus.github.io/Reactify/api/tipos/NavListPart.md).

## Citado pelos tipos

[DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavListProps.json](https://geminexus.github.io/Reactify/api/types/NavListProps.json).
