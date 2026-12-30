import{a as e}from"./components-CsAIZYM2.js";import{Nn as t}from"./base-ui-DhyQ_J3G.js";import{n}from"./lib-CfRc5yw9.js";var r=t(),i={toc:[{id:`instale-o-pacote`,title:`Instale o pacote`,level:2},{id:`carregue-o-tema`,title:`Carregue o tema`,level:2},{id:`monte-o-provider`,title:`Monte o provider`,level:2},{id:`configure-o-kit`,title:`Configure o kit`,level:2},{id:`tema-escuro-sem-piscar`,title:`Tema escuro sem piscar`,level:2},{id:`nextjs`,title:`Next.js`,level:2}]};function a(e){let t={a:`a`,code:`code`,h2:`h2`,p:`p`,pre:`pre`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,...n(),...e.components};return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(t.h2,{id:`instale-o-pacote`,children:`Instale o pacote`}),`
`,(0,r.jsxs)(t.p,{children:[`O kit sai no npm como `,(0,r.jsx)(t.code,{children:`@geminexus/reactify`}),`, com React 19.2 ou mais novo, Tailwind 4, Zod 4 e React Hook Form 7.92 ou mais novo como pares. As fontes vêm dos pacotes `,(0,r.jsx)(t.code,{children:`@fontsource-variable`}),`.`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-sh`,children:`pnpm add @geminexus/reactify react react-dom tailwindcss zod react-hook-form
pnpm add @fontsource-variable/inter @fontsource-variable/jetbrains-mono
`})}),`
`,(0,r.jsxs)(t.p,{children:[`Os pares ficam no app, numa cópia só: duas cópias do Zod quebram a validação do `,(0,r.jsx)(t.code,{children:`FormBuilder`}),`, e duas do React Hook Form não se enxergam. O pacote é ESM, com tipos para `,(0,r.jsx)(t.code,{children:`moduleResolution`}),` `,(0,r.jsx)(t.code,{children:`bundler`}),` e `,(0,r.jsx)(t.code,{children:`nodenext`}),`. Os pares opcionais (os do Storybook, só para `,(0,r.jsx)(t.code,{children:`@geminexus/reactify/storybook/*`}),`) estão no guia que vem no pacote, `,(0,r.jsx)(t.code,{children:`node_modules/@geminexus/reactify/AGENTS.md`}),`.`]}),`
`,(0,r.jsxs)(t.p,{children:[`Para validar com o schema um formulário seu (o `,(0,r.jsx)(t.code,{children:`FormSections`}),` ou os campos soltos dentro do seu `,(0,r.jsx)(t.code,{children:`useForm`}),`), instale também o resolver:`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-sh`,children:`pnpm add @hookform/resolvers
`})}),`
`,(0,r.jsxs)(t.p,{children:[`Passe a ele o mapa de erros do kit, `,(0,r.jsx)(t.code,{children:`zodResolver(schema, { error: createKitErrorMap(messages, locale) })`}),`, para as mensagens saírem no idioma do provider, como no `,(0,r.jsx)(t.code,{children:`FormBuilder`}),`. Veja `,(0,r.jsx)(t.a,{href:`/comecar/schema-ou-convencional`,children:`Schema ou convencional`}),`.`]}),`
`,(0,r.jsx)(t.h2,{id:`carregue-o-tema`,children:`Carregue o tema`}),`
`,(0,r.jsxs)(t.p,{children:[`No CSS de entrada do app, o Tailwind, o tema do kit e as duas fontes (Inter no texto, JetBrains Mono no código). O tema já aponta o Tailwind para o código do kit: não escreva caminho de `,(0,r.jsx)(t.code,{children:`node_modules`}),`.`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-css`,children:`@import "tailwindcss";
@import "@geminexus/reactify/styles/theme.css";
@import "@fontsource-variable/inter";
@import "@fontsource-variable/jetbrains-mono";
`})}),`
`,(0,r.jsxs)(t.p,{children:[`A marca é uma variável só; sem ela, vale o azul do kit. Veja `,(0,r.jsx)(t.a,{href:`/estilos/cor`,children:`Cor`}),`.`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-css`,children:`:root {
  --brand: #087cf0;
}
`})}),`
`,(0,r.jsx)(t.h2,{id:`monte-o-provider`,children:`Monte o provider`}),`
`,(0,r.jsxs)(t.p,{children:[`Ponha o `,(0,r.jsx)(t.code,{children:`KitProvider`}),` uma vez na raiz, dentro do router. Ele leva o idioma, a moeda, os links do router e o tema a todas as peças, e monta o que é global (os avisos e o `,(0,r.jsx)(t.code,{children:`confirm()`}),`).`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-tsx`,children:`import { KitProvider, createLinkRenderer } from "@geminexus/reactify";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

// Fora do componente: o mesmo \`linkRenderer\` a cada render.
const linkRenderer = createLinkRenderer(Link);

export function Root({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <KitProvider locale="pt-BR" currency="BRL" linkRenderer={linkRenderer} currentPath={pathname}>
      {children}
    </KitProvider>
  );
}
`})}),`
`,(0,r.jsxs)(t.p,{children:[`O `,(0,r.jsx)(t.code,{children:`createLinkRenderer`}),` liga os links do kit ao `,(0,r.jsx)(t.code,{children:`Link`}),` do seu router: destino interno troca de tela sem recarregar, e o externo (`,(0,r.jsx)(t.code,{children:`https:`}),`, `,(0,r.jsx)(t.code,{children:`mailto:`}),`) fica num `,(0,r.jsx)(t.code,{children:`<a>`}),` comum. Em outro router, muda o `,(0,r.jsx)(t.code,{children:`Link`}),`, a opção `,(0,r.jsx)(t.code,{children:`router`}),` e de onde vem o caminho:`]}),`
`,(0,r.jsxs)(t.table,{children:[(0,r.jsx)(t.thead,{children:(0,r.jsxs)(t.tr,{children:[(0,r.jsx)(t.th,{children:`Router`}),(0,r.jsx)(t.th,{children:(0,r.jsx)(t.code,{children:`linkRenderer`})}),(0,r.jsx)(t.th,{children:(0,r.jsx)(t.code,{children:`currentPath`})})]})}),(0,r.jsxs)(t.tbody,{children:[(0,r.jsxs)(t.tr,{children:[(0,r.jsx)(t.td,{children:`React Router`}),(0,r.jsx)(t.td,{children:(0,r.jsx)(t.code,{children:`createLinkRenderer(Link)`})}),(0,r.jsx)(t.td,{children:(0,r.jsx)(t.code,{children:`useLocation().pathname`})})]}),(0,r.jsxs)(t.tr,{children:[(0,r.jsx)(t.td,{children:`Next.js`}),(0,r.jsx)(t.td,{children:(0,r.jsx)(t.code,{children:`createLinkRenderer(Link, { router: "next" })`})}),(0,r.jsxs)(t.td,{children:[(0,r.jsx)(t.code,{children:`usePathname()`}),` (num componente com `,(0,r.jsx)(t.code,{children:`"use client"`}),`)`]})]}),(0,r.jsxs)(t.tr,{children:[(0,r.jsx)(t.td,{children:`TanStack Router`}),(0,r.jsx)(t.td,{children:(0,r.jsx)(t.code,{children:`createLinkRenderer(Link, { router: "tanstack" })`})}),(0,r.jsx)(t.td,{children:(0,r.jsx)(t.code,{children:`useRouterState({ select: (s) => s.location.pathname })`})})]})]})]}),`
`,(0,r.jsxs)(t.p,{children:[`O `,(0,r.jsx)(t.code,{children:`currentPath`}),` marca sozinho o item ativo da navegação. Os outros ajustes do provider (textos, padrões por peça, ícones) estão no `,(0,r.jsx)(t.a,{href:`/componentes/kit-provider`,children:`KitProvider`}),`.`]}),`
`,(0,r.jsx)(t.h2,{id:`configure-o-kit`,children:`Configure o kit`}),`
`,(0,r.jsxs)(t.p,{children:[(0,r.jsx)(t.code,{children:`createKit`}),` junta a marca, o raio, a fonte, a escala e os padrões do provider num objeto tipado, que vai ao `,(0,r.jsx)(t.code,{children:`KitProvider`}),` em `,(0,r.jsx)(t.code,{children:`kit`}),`. O CSS da marca (`,(0,r.jsx)(t.code,{children:`:root { --brand }`}),`) continua valendo, e o estilo do `,(0,r.jsx)(t.code,{children:`createKit`}),` vence quando os dois existem.`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-tsx`,children:`import { KitProvider, createKit } from "@geminexus/reactify";

const kit = createKit({ brand: "#b45309", radius: "md", locale: "pt-BR", currency: "BRL" });

<KitProvider kit={kit}>{children}</KitProvider>;
`})}),`
`,(0,r.jsxs)(t.p,{children:[`Veja `,(0,r.jsx)(t.a,{href:`/recursos/configuracao`,children:`Configuração`}),`.`]}),`
`,(0,r.jsx)(t.h2,{id:`tema-escuro-sem-piscar`,children:`Tema escuro sem piscar`}),`
`,(0,r.jsxs)(t.p,{children:[`O tema vai como classe no `,(0,r.jsx)(t.code,{children:`<html>`}),`. Para a página já abrir no tema, no tamanho e na marca escolhidos, ponha o `,(0,r.jsx)(t.code,{children:`<KitScript />`}),` no `,(0,r.jsx)(t.code,{children:`<head>`}),`; o `,(0,r.jsx)(t.code,{children:`useTheme()`}),` e o `,(0,r.jsx)(t.code,{children:`useKitPreferences()`}),` trocam depois. Sob CSP estrita, passe o `,(0,r.jsx)(t.code,{children:`nonce`}),` ou sirva o arquivo `,(0,r.jsx)(t.code,{children:`kit-init.js`}),` (veja `,(0,r.jsx)(t.a,{href:`/recursos/configuracao#primeira-pintura-sem-piscar`,children:`Configuração`}),`).`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-tsx`,children:`import { KitScript } from "@geminexus/reactify";

<head>
  <KitScript />
</head>;
`})}),`
`,(0,r.jsx)(t.h2,{id:`nextjs`,children:`Next.js`}),`
`,(0,r.jsxs)(t.p,{children:[`Importe pela raiz, como em qualquer app. No dev, para o Next não carregar o pacote inteiro a cada página, ligue o `,(0,r.jsx)(t.code,{children:`optimizePackageImports`}),`:`]}),`
`,(0,r.jsx)(t.pre,{children:(0,r.jsx)(t.code,{className:`language-ts`,children:`// next.config.ts
import type { NextConfig } from "next";

const config: NextConfig = {
  experimental: { optimizePackageImports: ["@geminexus/reactify"] },
};

export default config;
`})}),`
`,(0,r.jsxs)(t.p,{children:[`Com o app de pé, monte a `,(0,r.jsx)(t.a,{href:`/comecar/primeira-tela`,children:`primeira tela`}),`.`]})]})}var o=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,r.jsx)(t,{...e,children:(0,r.jsx)(a,{...e})}):a(e)});export{o as default,i as handle};