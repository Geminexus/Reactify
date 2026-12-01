import type { Decorator } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import { KitProvider, type LinkRenderer } from "../src/lib/kit-provider";

// Na vitrine não há router: o link do kit (`KitProvider`) não sai da página
// do exemplo, para um clique não trocar o quadro por uma rota inexistente.
const previewLink: LinkRenderer = (href, children, props) => (
  <a href={href} {...props} onClick={(event) => event.preventDefault()}>
    {children}
  </a>
);

// Decorators comuns à vitrine do kit e ao Storybook de Domínio do client.
export const kitDecorators: Decorator[] = [
  (Story) => (
    <KitProvider linkRenderer={previewLink}>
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
