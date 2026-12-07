# NavLink

Link de primeiro nível da navegação.

```tsx
import type { NavLink } from "@geminexus/reactify";
```

## Definição

```ts
interface NavLink {
  /** Chave estável; o kit compara o `activeId` com ela. */
  id: string;
  label: string;
  /** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */
  icon?: ReactNode;
  href: string;
  /** Contagem de pendências (aprovações, falhas novas); `0` não aparece. */
  badge?: number;
  /**
   * Casa só o caminho igual ao `href` (com `currentPath`), não as páginas
   * dentro dele. Padrão: casa também `href/...`.
   */
  exact?: boolean;
  /**
   * Item indisponível: fica visível com `aria-disabled="true"`, sem navegar e
   * nunca ativo. Em texto, é o motivo: o leitor de tela o lê como descrição
   * e a drawer aberta e o rail o mostram numa dica.
   */
  disabled?: boolean | string;
  /** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */
  target?: string;
  /** `true` põe o link na barra inferior do celular (`BottomNav`). */
  mobile?: boolean;
  /** Vai no `<a>` do link. */
  "data-testid"?: string;
}
```

## Citado pelos tipos

[NavItem](https://geminexus.github.io/Reactify/api/tipos/NavItem.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavLink.json](https://geminexus.github.io/Reactify/api/types/NavLink.json).
