---
"@geminexus/reactify": patch
---

Navegar pela casca ficou mais leve no celular. A rota sai do `useKit()` e passa a ser lida por `useCurrentPath()` (em `helpers`): trocar de página não redesenha mais toda peça que lê o kit. Abrir e fechar as drawers do `AppShell` redesenha só a `Drawer` e os botões que a abrem (o `useAppShell()` continua igual). No toque, os itens de navegação sem motivo de desabilitado não montam mais a dica, que só abre com mouse.
