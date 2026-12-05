import { defineMain } from "@storybook/react-vite/node";
import remarkGfm from "remark-gfm";

// Vitrine do Reactify: só as peças e os Fundamentos do pacote. As stories das
// telas do app ficam no Storybook do app consumidor.
export default defineMain({
  framework: "@storybook/react-vite",
  stories: [
    "../../../packages/reactify/src/**/*.stories.tsx",
    "../../../packages/reactify/src/docs/**/*.mdx",
  ],
  // Arquivos da vitrine servidos na raiz (as ilustrações de produto das
  // stories ficam em `public/products/`), sem depender de rede.
  staticDirs: ["../public"],
  addons: [
    // O MDX do Storybook não traz GFM: sem o plugin, tabela em Markdown sai
    // como parágrafo de barras e hífens.
    {
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-a11y",
    // Stories como testes no Vitest (Chromium): painel Testes da vitrine e
    // `make test:stories`. Os projetos ficam em `apps/storybook/vitest.config.ts`.
    "@storybook/addon-vitest",
  ],
  // Recursos ligados de propósito, mesmo os que já são padrão da 11: a página
  // Fundamentos/Recursos da vitrine lista cada um, adotado ou descartado.
  features: {
    // Metadados dos componentes extraídos no servidor (TypeScript): alimentam
    // a tabela de props da aba Docs, o painel Code e os manifestos.
    docgenServer: true,
    // `manifests/components.json` e `manifests/docs.json` no build, para
    // ferramentas e agentes lerem o kit sem abrir a vitrine.
    componentsManifest: true,
    viewport: true,
    backgrounds: true,
    measure: true,
    outline: true,
    highlight: true,
    controls: true,
    actions: true,
    // A vitrine não é projeto novo de Storybook: o guia de primeiros passos
    // só ocupa a lateral e o menu.
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
  },
  tags: {
    // Story que só existe para uma página MDX (`<Canvas of>`): sai da lateral
    // e do filtro, e a página continua mostrando o quadro.
    "docs-only": { hideFromSidebar: true, hideFromFilterPanel: true },
  },
  core: {
    disableTelemetry: true,
    builder: {
      name: "@storybook/builder-vite",
      options: { viteConfigPath: ".storybook/vite.config.ts" },
    },
  },
  // Ordem da sidebar da spec do kit (D5). Na 11 o `storySort` sai do preview e
  // vira `storySorts` aqui. Em Fundamentos, Customização abre a seção (é a
  // porta de entrada de quem quer mudar o kit) e Padrões vem logo depois.
  storySorts: [
    {
      order: [
        "Fundamentos",
        ["Customização", "Padrões"],
        "Ações",
        "Formulário",
        "Dados",
        "Feedback",
        "Sobreposição",
        "Navegação",
        "Cascas",
        "Conteúdo",
      ],
    },
  ],
});
