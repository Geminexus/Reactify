import { definePreview } from "@storybook/react-vite";
import "./storybook.css";
import { kitDecorators } from "../../../packages/reactify/src/storybook/decorators";
import { ThemedDocsContainer } from "../../../packages/reactify/src/storybook/docs-container";
import { KitDocsPage } from "../../../packages/reactify/src/storybook/docs-page";
import {
  KIT_BACKGROUNDS,
  KIT_GLOBAL_TYPES,
  KIT_INITIAL_GLOBALS,
} from "../../../packages/reactify/src/storybook/globals";
import { KIT_VIEWPORTS } from "../../../packages/reactify/src/storybook/viewports";
import addonDocs from "@storybook/addon-docs";
import addonA11y from "@storybook/addon-a11y";

export default definePreview({
  // Toda peça ganha a página de docs (propósito, quando usar, exemplos), como
  // promete o README do kit.
  tags: ["autodocs"],
  // O `KitProvider` dos decorators monta o `Toaster` (um host por página).
  decorators: kitDecorators,
  // Tema, idioma e densidade do `KitProvider` na barra. A página
  // Fundamentos/Recursos da vitrine explica cada barra.
  globalTypes: KIT_GLOBAL_TYPES,
  initialGlobals: KIT_INITIAL_GLOBALS,
  parameters: {
    layout: "centered",
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    docs: {
      // O índice lateral lista as seções (h2) e as subseções (h3). Vale para
      // toda página: numa MDX sem story o Storybook ignora o `toc` do `<Meta>`
      // e lê só este.
      toc: { headingSelector: "h2, h3" },
      container: ThemedDocsContainer,
      page: KitDocsPage,
      // O painel Code mostra o JSX da story e segue os controles.
      codePanel: true,
    },
    // Violação de acessibilidade reprova a story no `make test:stories` e
    // no painel Testes. Exceção só por story e por regra, com o motivo.
    a11y: { test: "error" },
    viewport: { options: KIT_VIEWPORTS },
    backgrounds: { options: KIT_BACKGROUNDS },
  },
  addons: [addonDocs(), addonA11y()],
});
