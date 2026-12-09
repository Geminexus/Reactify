---
"@geminexus/reactify": minor
---

Casca e rolagem.

- A geometria da casca vai ao `:root` (`--shell-top`, `--shell-bottom`, `--shell-left`, `--shell-right`, com `scroll-padding`) e ao novo `useShellGeometry()` em `helpers` (`scroller`, `scrollMode`, `insets`, `inShell` e `scrollToTop`).
- `Toaster`: fica acima da app bar e da `BottomNav` e aceita `position` por breakpoint.
- Popover, Select, Combobox, Tooltip, menu e menu de contexto não cobrem mais a app bar nem a `BottomNav` (a `collisionPadding` do uso vence). Os seis primitivos viraram camada sobre o shadcn, sem mudar a API.
- `AppBar`, caixa da `mobileNav`, `BottomNav`, link de pular, raiz do `AppShell` e `Drawer` temporária respeitam a área segura com `viewport-fit=cover`.
- `AppShell`: `restoreScroll` (padrão `true`, aceita `KitDefaults.AppShell`) restaura o `main` no voltar e no avançar.
- `DataTable` com `stickyHeader`: altura padrão de 70% da área visível do `main` da casca.
- `Page` e `Container` com `gutters` definem `--page-gutter`.
- Novo `useInView` em `helpers`.
- `List`: rolagem infinita (`hasMore`, `onEndReached`, `loadingMore`, `loadMoreError`, `endLabel`), a parte `end` e `data-loading` e `data-error` nela.
- `KitProvider`: o que o app põe no `<html>` vale enquanto a config do kit não tem a chave; duas raízes ao mesmo tempo avisam em dev.

Quebra:

- O `offset` e o `mobileOffset` do `Toaster` passam a contar a partir da borda livre e somam a casca e a área segura: quem passava um `offset` alto para fugir da `BottomNav` deve baixá-lo.
- Voltar e avançar no histórico restauram a posição do `main` em vez de ir ao topo (`restoreScroll={false}` volta ao antigo). A troca é sempre instantânea e ignora o `scroll-behavior: smooth` do app. As posições vivem enquanto a casca vive: remontar o `AppShell` por página perde a restauração. Com o documento rolando no celular, o kit não restaura.
- `BOTTOM_NAV_INSET` sai da raiz do pacote: use `var(--shell-bottom)`.
- `DataTable` com `stickyHeader`: a altura padrão passa a 70% da área visível do `main` da casca (fora da casca, 70dvh).
- `KitMessages` ganha três chaves obrigatórias (`loadingMore`, `loadMoreFailed`, `listEnd`): quem tem catálogo próprio precisa traduzi-las.
- Dois `KitProvider` raiz ao mesmo tempo passam a avisar no console em desenvolvimento.
