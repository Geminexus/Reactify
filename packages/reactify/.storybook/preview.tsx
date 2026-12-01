import type { Preview } from "@storybook/react-vite";
import "./storybook.css";
import { kitDecorators } from "./decorators";
import { ThemedDocsContainer } from "./docs-container";
import { KitDocsPage } from "./docs-page";
import { KIT_VIEWPORTS } from "./viewports";

const preview: Preview = {
  // Toda peça ganha a página de docs (propósito, quando usar, exemplos), como
  // promete o README do kit.
  tags: ["autodocs"],
  decorators: kitDecorators,
  parameters: {
    layout: "centered",
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    docs: { toc: true, container: ThemedDocsContainer, page: KitDocsPage },
    options: {
      // Inline: o Storybook lê o storySort estaticamente. Ordem da spec do kit (D5).
      storySort: {
        order: [
          "Fundamentos",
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
    },
    viewport: { options: KIT_VIEWPORTS },
  },
};

export default preview;
