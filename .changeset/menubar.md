---
"@geminexus/reactify": minor
---

Peça nova `Menubar`: a barra de menus de um app (Arquivo, Editar, Exibir), descrita por dados. Os itens são `ActionConfig` (confirmação, andamento, `href`, motivo do desabilitado), mais `shortcut` (o atalho à vista), `type: "separator"`, `type: "checkbox"` e `type: "submenu"`. Uma parada de Tab, setas entre os menus. `collapsed` (padrão `{ mobile: true }`) recolhe a barra num botão com os menus como submenus. Primitivo novo `Menubar` em `./primitives`.
