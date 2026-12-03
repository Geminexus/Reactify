import { definePreview, type Decorator } from "@storybook/react-vite";
import { Toaster } from "../../../packages/reactify/src/components/feedback/toast/toast";
import "./storybook.css";
import "./docs.css";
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

// Um `<Toaster />` por página: o decorator roda por story, e na página de docs
// (várias stories) montaria um host por exemplo, mostrando cada toast N vezes.
// Por isso só monta no modo story; no modo docs, o `ThemedDocsContainer` monta
// o dele. Fica fora de `kitDecorators`, que o Storybook do app também usa. A
// story que monta o próprio host liga `parameters.pageToaster: false`.
const withPageToaster: Decorator = (Story, context) => (
  <>
    <Story />
    {context.viewMode === "story" && context.parameters.pageToaster !== false && <Toaster />}
  </>
);

export default definePreview({
  // Toda peça ganha a página de docs (propósito, quando usar, exemplos), como
  // promete o README do kit.
  tags: ["autodocs"],
  // O primeiro da lista é o mais interno: o `Toaster` fica dentro do
  // `KitProvider` e herda o tema e os textos do kit.
  decorators: [withPageToaster, ...kitDecorators],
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
    // Violação de acessibilidade reprova a story no `make kit:test-stories` e
    // no painel Testes. Exceção só por story e por regra, com o motivo.
    a11y: { test: "error" },
    viewport: { options: KIT_VIEWPORTS },
    backgrounds: { options: KIT_BACKGROUNDS },
  },
  addons: [addonDocs(), addonA11y()],
});
