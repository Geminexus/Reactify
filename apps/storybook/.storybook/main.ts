import { defineMain } from "@storybook/react-vite/node";

// Bancada do Reactify: as stories das peças e dos Fundamentos, fora do pacote,
// importando o kit pelos caminhos públicos. As stories das telas do app ficam
// no Storybook do app consumidor. Só os estados: o guia de cada peça mora no
// site.
export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.stories.tsx"],
  // Arquivos da bancada servidos na raiz (as ilustrações de produto das
  // stories ficam em `public/products/`), sem depender de rede.
  staticDirs: ["../public"],
  addons: [
    // A descrição de cada peça e story (`parameters.docs`), que o `docs show`
    // das ferramentas entrega; nenhuma MDX entra no glob.
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    // Stories como testes no Vitest (Chromium): painel Testes da bancada e
    // `make test:stories`. Os projetos ficam em `apps/storybook/vitest.config.ts`.
    "@storybook/addon-vitest",
  ],
  // Recursos ligados de propósito, mesmo os que já são padrão da 11.
  features: {
    // Metadados dos componentes extraídos no servidor (TypeScript): alimentam
    // o painel Code, os manifestos e o `docs show` das ferramentas.
    docgenServer: true,
    // `manifests/components.json` e `manifests/docs.json` no build, para
    // ferramentas e agentes lerem o kit sem abrir a bancada.
    componentsManifest: true,
    viewport: true,
    backgrounds: true,
    measure: true,
    outline: true,
    highlight: true,
    controls: true,
    actions: true,
    // A bancada não é projeto novo de Storybook: o guia de primeiros passos
    // só ocupa a lateral e o menu.
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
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
