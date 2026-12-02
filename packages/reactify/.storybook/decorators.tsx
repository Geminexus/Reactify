import type { Decorator } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import { KitProvider, type LinkRenderer } from "../src/lib/kit-provider";
import type { KitTheme } from "../src/lib/theme";

// Na vitrine não há router: o link do kit (`KitProvider`) não sai da página
// do exemplo, para um clique não trocar o quadro por uma rota inexistente.
const previewLink: LinkRenderer = (href, children, props) => (
  <a href={href} {...props} onClick={(event) => event.preventDefault()}>
    {children}
  </a>
);

// O tema da barra (global `theme` do addon-themes) manda no `KitProvider`:
// sem gravar, para uma escolha feita numa story não prender a barra.
const toolbarTheme: Partial<Record<string, KitTheme>> = { claro: "light", escuro: "dark" };

// Decorators comuns à vitrine do kit e ao Storybook de Domínio do client.
export const kitDecorators: Decorator[] = [
  (Story, context) => (
    <KitProvider
      linkRenderer={previewLink}
      theme={toolbarTheme[String(context.globals.theme)] ?? "system"}
      themeStorageKey={null}
    >
      <Story />
    </KitProvider>
  ),
  // O tema inicial segue o do sistema (`prefers-color-scheme`)
  // até a pessoa escolher outro na barra.
  withThemeByClassName({
    themes: { claro: "", escuro: "dark" },
    defaultTheme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro",
  }),
];
