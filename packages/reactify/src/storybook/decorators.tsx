import type { Decorator } from "@storybook/react-vite";
import { KitProvider, type LinkRenderer } from "../lib/kit-provider";
import { allowConcurrentRootLayers } from "../lib/root-layers";
import { toolbarDensity, toolbarLocale, toolbarTheme } from "./globals";

// O Storybook monta um root React por story (e o do container na página de
// docs), cada um com o seu `KitProvider` raiz, todos com a mesma config: ali
// várias raízes ao mesmo tempo não são engano, e o aviso se cala.
allowConcurrentRootLayers("KitProvider");

// Na vitrine não há router: o link do kit (`KitProvider`) não sai da página
// do exemplo, para um clique não trocar o quadro por uma rota inexistente. O
// `onClick` que a peça manda (fechar a gaveta, o menu) roda antes.
const previewLink: LinkRenderer = (href, children, props) => (
  <a
    href={href}
    {...props}
    onClick={(event) => {
      props.onClick?.(event);
      event.preventDefault();
    }}
  >
    {children}
  </a>
);

// Fora do render: um objeto novo por story trocaria a config do provider.
const noStoredPreferences = { storageKey: null };

// Decorators comuns à vitrine do kit e ao Storybook do app consumidor. O
// tema, o idioma e a densidade vêm das barras (`globals.ts`); sem a barra (o
// Storybook do app só tem a de tema), o provider fica nos padrões. O
// `KitProvider` aplica a classe do tema no <html>, sem gravar: uma escolha
// feita numa story não prende a barra. Sem tema escolhido, segue o sistema.
export const kitDecorators: Decorator[] = [
  (Story, context) => {
    const language = toolbarLocale(context.globals.locale);
    const theme = toolbarTheme(context.globals.theme);
    // A classe do tema vai para o <html> aqui, no render, antes de a story
    // montar (como o addon de temas fazia). Só pelo efeito do `KitProvider`,
    // com a máquina carregada, o axe das stories como testes chegou a medir
    // um estado misto: texto do claro sobre fundo do escuro.
    const resolved =
      theme === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : theme;
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(resolved);
    return (
      <KitProvider
        linkRenderer={previewLink}
        theme={theme}
        themeStorageKey={null}
        // Tamanho e densidade também não gravam: o `localStorage` é um só para
        // as stories abertas ao mesmo tempo (os testes rodam em paralelo na
        // mesma origem), e o `x-large` de uma story escalava as outras.
        preferences={noStoredPreferences}
        locale={language?.locale}
        messages={language?.messages}
        defaults={toolbarDensity(context.globals.density)}
        // Um host de toasts por página: o decorator roda por story, e na página
        // de docs (várias stories) montaria um por exemplo, mostrando cada
        // toast N vezes. Só monta no modo story; no modo docs, o
        // `ThemedDocsContainer` monta o dele. A story que monta o próprio host
        // liga `parameters.pageToaster: false`.
        toaster={
          context.viewMode === "story" && context.parameters.pageToaster !== false ? {} : false
        }
      >
        <Story />
      </KitProvider>
    );
  },
];
