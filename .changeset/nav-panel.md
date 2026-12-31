---
"@geminexus/reactify": minor
---

Menu de site com painel na `AppBar`: o grupo da `nav` com `layout: "panel"` abre um painel largo no lugar do menu suspenso. Os links do grupo aceitam `icon` e `description`, cada grupo de dentro vira uma coluna com título e `featured` põe um cartão de destaque (`NavFeatured`). O gatilho é um botão que expande e o painel traz links comuns; um painel só serve a todos os grupos, e trocar de grupo o move e redimensiona sem fechar. Na `Drawer`, na `NavList` e na `BottomNav` o grupo abre como qualquer outro. Partes novas da `AppBar`: `navPanel`, `navPanelItem` e `navPanelFeatured`. Primitivo novo `NavigationMenu` (`@geminexus/reactify/primitives`), sobre o do Base UI, com o movimento do kit.
