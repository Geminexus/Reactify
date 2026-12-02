import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";

// Vitrine do ui-kit: só as peças e os Fundamentos do pacote. As stories das
// telas do app ficam no Storybook do app consumidor.
const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.stories.tsx", "../src/docs/**/*.mdx"],
  // Arquivos da vitrine servidos na raiz (as ilustrações de produto das
  // stories ficam em `public/products/`), sem depender de rede.
  staticDirs: ["./public"],
  addons: [
    // O MDX do Storybook não traz GFM: sem o plugin, tabela em Markdown sai
    // como parágrafo de barras e hífens.
    {
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-a11y",
    "@storybook/addon-themes",
  ],
  core: {
    disableTelemetry: true,
    builder: {
      name: "@storybook/builder-vite",
      options: { viteConfigPath: ".storybook/vite.config.ts" },
    },
  },
};

export default config;
