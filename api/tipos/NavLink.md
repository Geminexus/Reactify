# NavLink

Link de primeiro nível da navegação.

```tsx
import type { NavLink } from "@geminexus/reactify";
```

## Definição

```ts
interface NavLink extends NavItemBase, NavItemIcons {
  href: string;
  /**
   * Casa só o caminho igual ao `href` (com `currentPath`), não as páginas
   * dentro dele. Padrão: casa também `href/...`.
   */
  exact?: boolean;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  /** `true` põe o link na barra inferior do celular (`BottomNav`). */
  mobile?: boolean;
  /**
   * Rótulo curto para os lugares estreitos: "Onde" para "Onde cantar". Na
   * barra do celular (`BottomNav`), é o rótulo visível e também o nome
   * acessível do item (o nome segue o texto que se vê). No rail recolhido, dá
   * a inicial do item sem ícone; a dica e o nome seguem o `label` inteiro. A
   * drawer aberta mostra o `label`. Por ser texto, a palavra que não cabe na
   * barra corta com reticências em todo navegador.
   */
  shortLabel?: string;
  /** Efeito ao seguir o link (registro, fechar um painel); não cancela a navegação. */
  onSelect?: () => void;
}
```

Tipos do kit citados: [NavItemBase](https://geminexus.github.io/Reactify/api/tipos/NavItemBase.md), [NavItemIcons](https://geminexus.github.io/Reactify/api/tipos/NavItemIcons.md).

## Citado pelos tipos

[NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavLink.json](https://geminexus.github.io/Reactify/api/types/NavLink.json).
