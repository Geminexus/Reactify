# AppShellScroll

Quem rola no celular: `main` (só o conteúdo; a raiz fica na altura da tela)
ou `document` (a página inteira, para a barra de endereço do navegador
recolher). No desktop só o `main` rola nos dois.

```tsx
import type { AppShellScroll } from "@geminexus/reactify";
```

## Definição

```ts
type AppShellScroll = "main" | "document";
```

## Usado em

- [AppShell](https://geminexus.github.io/Reactify/api/AppShell.md): `scroll`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AppShellScroll.json](https://geminexus.github.io/Reactify/api/types/AppShellScroll.json).
