# Instalação

Instale o pacote, carregue o tema, monte o provider e configure o kit na raiz do app.

## Instale o pacote

O kit sai no npm como `@geminexus/reactify`, com React 19.2 ou mais novo, Tailwind 4, Zod 4 e React Hook Form 7.92 ou mais novo como pares. As fontes vêm dos pacotes `@fontsource-variable`.

```sh
pnpm add @geminexus/reactify react react-dom tailwindcss zod react-hook-form
pnpm add @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

Os pares ficam no app, numa cópia só: duas cópias do Zod quebram a validação do `FormBuilder`, e duas do React Hook Form não se enxergam. O pacote é ESM, com tipos para `moduleResolution` `bundler` e `nodenext`. Os pares opcionais (os do Storybook, só para `@geminexus/reactify/storybook/*`) estão no guia que vem no pacote, `node_modules/@geminexus/reactify/AGENTS.md`.

Para validar com o schema um formulário seu (o `FormSections` ou os campos soltos dentro do seu `useForm`), instale também o resolver:

```sh
pnpm add @hookform/resolvers
```

Passe a ele o mapa de erros do kit, `zodResolver(schema, { error: createKitErrorMap(messages, locale) })`, para as mensagens saírem no idioma do provider, como no `FormBuilder`. Veja [Schema ou convencional](https://geminexus.github.io/Reactify/comecar/schema-ou-convencional.md).

## Carregue o tema

No CSS de entrada do app, o Tailwind, o tema do kit e as duas fontes (Inter no texto, JetBrains Mono no código). O tema já aponta o Tailwind para o código do kit: não escreva caminho de `node_modules`.

```css
@import "tailwindcss";
@import "@geminexus/reactify/styles/theme.css";
@import "@fontsource-variable/inter";
@import "@fontsource-variable/jetbrains-mono";
```

A marca é uma variável só; sem ela, vale o azul do kit. Veja [Cor](https://geminexus.github.io/Reactify/estilos/cor.md).

```css
:root {
  --brand: #087cf0;
}
```

## Monte o provider

Ponha o `KitProvider` uma vez na raiz, dentro do router. Ele leva o idioma, a moeda, os links do router e o tema a todas as peças, e monta o que é global (os avisos e o `confirm()`).

```tsx
import { KitProvider, createLinkRenderer } from "@geminexus/reactify";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

// Fora do componente: o mesmo `linkRenderer` a cada render.
const linkRenderer = createLinkRenderer(Link);

export function Root({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <KitProvider locale="pt-BR" currency="BRL" linkRenderer={linkRenderer} currentPath={pathname}>
      {children}
    </KitProvider>
  );
}
```

O `createLinkRenderer` liga os links do kit ao `Link` do seu router: destino interno troca de tela sem recarregar, e o externo (`https:`, `mailto:`) fica num `<a>` comum. Em outro router, muda o `Link`, a opção `router` e de onde vem o caminho:

| Router          | `linkRenderer`                                     | `currentPath`                                            |
| --------------- | -------------------------------------------------- | -------------------------------------------------------- |
| React Router    | `createLinkRenderer(Link)`                         | `useLocation().pathname`                                 |
| Next.js         | `createLinkRenderer(Link, { router: "next" })`     | `usePathname()` (num componente com `"use client"`)      |
| TanStack Router | `createLinkRenderer(Link, { router: "tanstack" })` | `useRouterState({ select: (s) => s.location.pathname })` |

O `currentPath` marca sozinho o item ativo da navegação. Os outros ajustes do provider (textos, padrões por peça, ícones) estão no [KitProvider](https://geminexus.github.io/Reactify/componentes/kit-provider.md).

## Configure o kit

`createKit` junta a marca, o raio, a fonte, a escala e os padrões do provider num objeto tipado, que vai ao `KitProvider` em `kit`. O CSS da marca (`:root { --brand }`) continua valendo, e o estilo do `createKit` vence quando os dois existem.

```tsx
import { KitProvider, createKit } from "@geminexus/reactify";

const kit = createKit({ brand: "#b45309", radius: "md", locale: "pt-BR", currency: "BRL" });

<KitProvider kit={kit}>{children}</KitProvider>;
```

Veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md).

## Tema escuro sem piscar

O tema vai como classe no `<html>`. Para a página já abrir no tema, no tamanho e na marca escolhidos, ponha o `<KitScript />` no `<head>`; o `useTheme()` e o `useKitPreferences()` trocam depois. Sob CSP estrita, passe o `nonce` ou sirva o arquivo `kit-init.js` (veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md#primeira-pintura-sem-piscar)).

```tsx
import { KitScript } from "@geminexus/reactify";

<head>
  <KitScript />
</head>;
```

## Next.js

Importe pela raiz, como em qualquer app. No dev, para o Next não carregar o pacote inteiro a cada página, ligue o `optimizePackageImports`:

```ts
// next.config.ts
import type { NextConfig } from "next";

const config: NextConfig = {
  experimental: { optimizePackageImports: ["@geminexus/reactify"] },
};

export default config;
```

Com o app de pé, monte a [primeira tela](https://geminexus.github.io/Reactify/comecar/primeira-tela.md).
