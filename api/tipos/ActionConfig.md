# ActionConfig

Uma ação descrita por configuração; a mesma forma serve ao menu, à barra e à
paleta de comandos. Com `href`, a ação é navegação e vira um link de verdade
(pelo `KitProvider`): abre em nova aba, mostra o destino e o leitor de tela
a anuncia como link.

```tsx
import type { ActionConfig } from "@geminexus/reactify";
```

## Definição

```ts
type ActionConfig = ActionBase &
  (
    | { onSelect: () => void; href?: undefined }
    | {
        /** Destino da navegação. */
        href: string;
        /** Efeito extra ao seguir o link (registro, fechar um painel). */
        onSelect?: () => void;
        /** Link não pede confirmação: confirme no destino. */
        confirm?: undefined;
      }
  );
```

Tipos do kit citados: [ActionBase](https://geminexus.github.io/Reactify/api/tipos/ActionBase.md).

## Usado em

- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `primaryAction`, `actions`
- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `actions`
- [ContextMenu](https://geminexus.github.io/Reactify/api/ContextMenu.md): `actions`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `actions`, `primaryAction`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `actions`, `primaryAction`

## Citado pelos tipos

[ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md), [CommandItemConfig](https://geminexus.github.io/Reactify/api/tipos/CommandItemConfig.md), [DataTableSelection](https://geminexus.github.io/Reactify/api/tipos/DataTableSelection.md), [IdlessAction](https://geminexus.github.io/Reactify/api/tipos/IdlessAction.md), [ListItemContent](https://geminexus.github.io/Reactify/api/tipos/ListItemContent.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionConfig.json](https://geminexus.github.io/Reactify/api/types/ActionConfig.json).
