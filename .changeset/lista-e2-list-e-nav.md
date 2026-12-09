---
"@geminexus/reactify": minor
---

`List` e Nav: contrato de peça e de item.

- `List`: composição (`renderItem`, `getItemId` e as peças `ListItem*`: posição, mídia, título, descrição, motivo, `details`, `meta`, `status` e ações), `itemProps` (eventos e `data-*` no `li`, como o preload), `ordered` com `start`, `mediaSize` e `mediaFrame`, `slotProps.queryState` e `slotProps.actionMenu`; props nativas e `ref` na raiz. `title` e `description` aceitam `ReactNode` (com `textValue`), e `disabled` aceita o motivo. `listParts` ganha `list` e as partes do item.
- `ListItem`: usável sozinho, na forma por props ou composta; dentro da `List` é o próprio `li`.
- Nav: `label` em `ReactNode` com `textValue`; `onSelect` nos links; ação em qualquer nível, com `badge`, `disabled` (motivo focável) e `mobile`; `mobile` no grupo e `disabled` no grupo; `itemProps` na `NavList`, na `Drawer` e na `BottomNav`, e `navItemProps` no `AppShell`; tipos `NavItemState`, `NavItemDomProps` e `NavItemPropsFn`; `NavList` aceita as props nativas do `nav`.
- `BottomNav`: desenha ação e grupo `mobile` (o grupo abre um menu para cima), mostra o motivo do desabilitado (mouse, foco e toque) e ganha a parte `submenu`.

Quebra:

- A raiz da `List` é uma `div`: o `className` vai nela (antes ia no `ul`) e o esqueleto não o recebe mais; classes de coluna (`max-md:grid-cols-2`) passam a `classNames.list`. O `ul` ganha `role="list"` explícito.
- `ListProps` virou união (`render` ou `renderItem`): quem estendia `ListProps` estende `ListBaseProps` (a parte comum, exportada).
- `ListItem` na forma por props: a `media` entra num `ListItemMedia` com `overflow-hidden rounded-md`, que corta selo ou anel que antes transbordava. `classNames.actions` da `List` cai na casa `ListItemActions`, não mais no invólucro interno do menu.
- Dentro da `List`, o `ListItem` é o próprio `li` (um nível a menos); o `status` é montado uma vez (sem segunda cópia no DOM); sai o `data-media` do `li`; a mídia da config passa a ser o `ListItemMedia`; o `render` ganha o segundo argumento (estado).
- `ListItem`: `title` passa a opcional; sem o `span` interno do título; grade de 6 colunas (antes 3), sem `gap`; sai o `data-slot="list-item-end"`; o clique nativo da raiz não é exposto (`onClick` é o do botão esticado); `listItemParts` ganha `position`, `details`, `status` e `reason`.
- Tipos alargados: `ListItemContent.title` e `description` de `string` para `ReactNode` (leia o texto por `textValue`), `disabled` do item de `boolean` para `boolean | string`; o `label` de `NavLink`, `NavChildLink`, `NavGroup`, `NavChildGroup`, `NavAction` e `NavSection` de `string` para `ReactNode`.
- `NavGroup.children` e `NavChildGroup.children` podem conter `NavAction`: quem itera os filhos assumindo link deve filtrar. `NavChildItem` inclui `NavAction`.
- `NavItemLabel` ganha `text?` e `NavIconBadge.label` passa a `string | undefined`.
- O marcador interno da ação da nav mudou de `data-slot="nav-action"` para `nav-list-action`; a `NavList` ganha `data-slot="nav-list"`.
- `bottomNavParts` ganha `submenu`. A `BottomNav` passa a desenhar ação e grupo `mobile` (antes só link) e o "Mais" conta a sobra de qualquer tipo. O rótulo perde a cópia invisível em negrito: o DOM tem um nó só (seletor ou teste que contava dois muda).
- A `Drawer` passa o `itemProps` pelo `useNavActive`; `AppShellState` ganha o campo opcional `navItemProps`.
