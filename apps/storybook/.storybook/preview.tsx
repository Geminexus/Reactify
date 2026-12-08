import { definePreview } from "@storybook/react-vite";
import "./storybook.css";
import { kitDecorators } from "@geminexus/reactify/storybook/decorators";
import {
  KIT_BACKGROUNDS,
  KIT_GLOBAL_TYPES,
  KIT_INITIAL_GLOBALS,
} from "@geminexus/reactify/storybook/globals";
import { KIT_VIEWPORTS } from "@geminexus/reactify/storybook/viewports";
import addonDocs from "@storybook/addon-docs";
import addonA11y from "@storybook/addon-a11y";

// Bancada de estados: sem página de docs gerada (a documentação mora no site).
export default definePreview({
  // O `KitProvider` dos decorators monta o `Toaster` (um host por página).
  decorators: kitDecorators,
  // Tema, idioma e densidade do `KitProvider` na barra.
  globalTypes: KIT_GLOBAL_TYPES,
  initialGlobals: KIT_INITIAL_GLOBALS,
  parameters: {
    layout: "centered",
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    docs: {
      // O painel Code mostra o JSX da story e segue os controles.
      codePanel: true,
    },
    // Violação de acessibilidade reprova a story no `make test:stories` e
    // no painel Testes. Exceção só por story e por regra, com o motivo.
    // Fora da checagem: os focus guards do Base UI (`aria-hidden` com
    // `tabindex="0"`), a armadilha de foco intencional de menu e popup aberto.
    // O axe os acusa (`aria-hidden-focus`) quando a checagem pega um menu no
    // meio da abertura ou do fechamento, e a story falhava só sob carga.
    a11y: { test: "error", context: { exclude: ["[data-base-ui-focus-guard]"] } },
    viewport: { options: KIT_VIEWPORTS },
    backgrounds: { options: KIT_BACKGROUNDS },
  },
  addons: [addonDocs(), addonA11y()],
});
