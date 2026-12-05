import type { DocSectionKey } from "../doc/define";
import type { ComponentGroupId, SectionId } from "../lib/sections";

/** Os textos da interface do site. Cada idioma traz o dicionário inteiro. */
export interface SiteMessages {
  /** Nome do site, no título da aba (`pageTitle`). */
  siteName: string;
  /** Separador entre o título da página e o nome do site na aba. */
  titleSeparator: string;
  /** Nome do idioma, no próprio idioma (seletor de idioma e rodapé). */
  languageName: string;
  /** Nome do seletor de idioma. */
  language: string;
  home: string;
  /** Rótulo do link da marca, para a página inicial. */
  brandHome: string;
  /** Navegação por seção da barra do topo (na página inicial). */
  sectionsNav: string;
  docNavigation: string;
  search: string;
  /** Atalho mostrado no botão de busca. No macOS é ⌘K: a busca (Task 8) deriva por plataforma. */
  searchShortcut: string;
  /** Motivo do botão de busca desabilitado, até a busca existir. */
  searchUnavailable: string;
  toggleTheme: string;
  onThisPage: string;
  pager: string;
  previous: string;
  next: string;
  fallbackTitle: string;
  fallbackBody: string;
  license: string;
  notFoundTitle: string;
  notFoundBody: string;
  errorTitle: string;
  errorBody: string;
  backHome: string;
  heroTitle: string;
  heroBody: string;
  getStarted: string;
  seeComponents: string;
  sections: Record<SectionId, string>;
  groups: Record<ComponentGroupId, string>;
  /** A página de API de uma peça (`/api/<Nome>`). */
  api: {
    /** Último item da trilha. */
    crumb: string;
    /** Título da aba do navegador (o `h1` fica só com o nome da peça). */
    pageTitle: (name: string) => string;
    /** Frase da página (`<meta name="description">`). */
    pageDescription: (name: string) => string;
    /** Nome da lista de abas. */
    sections: string;
    tabs: Record<ApiSection, string>;
    filter: string;
    columns: { name: string; type: string; default: string; description: string; usage: string };
    required: string;
    /** Seção sem nenhum item. */
    empty: Record<ApiSection, string>;
    /** O filtro não achou nada na seção aberta. */
    noMatch: string;
    /** De onde vêm as props repassadas (`inherits`: `react`, `@base-ui/react`). */
    inherits: (packages: readonly string[]) => string;
  };
  componentDoc: ComponentDocMessages;
}

/** A largura de uma moldura de exemplo: celular (390), tablet (820) ou a da página. */
export type ExampleWidth = "mobile" | "tablet" | "desktop";

/** A página de um componente (`ComponentDocPage`) e as peças dela. */
export interface ComponentDocMessages {
  /** Os títulos das seções, na ordem fixa. */
  sections: Record<DocSectionKey, string>;
  copyImport: string;
  /** Sem `ApiDoc` com descrição. */
  apiFallback: string;
  /** O resumo recolhido no fim da página. */
  whenToUse: string;
  a11y: { keys: string; action: string };
  playground: {
    /** Nome da área do componente ao vivo. */
    preview: string;
    options: string;
    /** O botão que abre os controles escondidos no contêiner estreito. */
    moreOptions: (props: readonly string[]) => string;
    /** Título do bloco de código do estado atual. */
    code: string;
  };
  example: {
    /** Nome da barra de um exemplo. */
    toolbar: (title: string) => string;
    /** Tema do exemplo, pelo que o botão faz. */
    themeTo: Record<"light" | "dark", string>;
    width: string;
    widths: Record<ExampleWidth, string>;
    showCode: string;
    hideCode: string;
    restore: string;
    /** Nome das abas dos arquivos. */
    files: string;
    /** Título do `iframe` na largura escolhida. */
    frame: (title: string, width: string) => string;
    loading: string;
  };
  anatomy: {
    /** Nome da peça desenhada com as partes marcadas. */
    figure: (name: string) => string;
    /** Partes que o estado desenhado não mostra. */
    otherStates: string;
    /** Nome da raiz na legenda (a parte de `className`). */
    root: string;
  };
}

/** As seções da página de API, na ordem das abas. */
export type ApiSection = "props" | "events" | "slots" | "parts";

export const ptBR: SiteMessages = {
  siteName: "Reactify",
  titleSeparator: " · ",
  languageName: "Português (Brasil)",
  language: "Idioma",
  home: "Início",
  brandHome: "Reactify, página inicial",
  sectionsNav: "Seções",
  docNavigation: "Navegação da doc",
  search: "Buscar na doc",
  searchShortcut: "Ctrl K",
  searchUnavailable: "A busca chega na próxima versão do site.",
  toggleTheme: "Alternar tema claro e escuro",
  onThisPage: "Nesta página",
  pager: "Página anterior e próxima",
  previous: "Anterior",
  next: "Próxima",
  fallbackTitle: "Esta página ainda não foi traduzida",
  fallbackBody: "Você está lendo a versão em português.",
  license: "Licença MIT",
  notFoundTitle: "Página não encontrada",
  notFoundBody: "O endereço não existe ou mudou de lugar.",
  errorTitle: "Algo deu errado",
  errorBody: "A página não abriu. Recarregue ou volte ao início.",
  backHome: "Voltar ao início",
  heroTitle: "Componentes React que se encaixam no seu sistema.",
  heroBody:
    "Casca, formulário, dados e feedback prontos para usar. Monte por configuração ou peça por peça, e ajuste em camadas: tokens, padrões, props e partes, sem fork.",
  getStarted: "Começar",
  seeComponents: "Ver componentes",
  sections: {
    comecar: "Começar",
    conceitos: "Conceitos",
    recursos: "Recursos",
    estilos: "Estilos",
    componentes: "Componentes",
    primitivos: "Primitivos",
  },
  groups: {
    casca: "Casca",
    contencao: "Contenção",
    navegacao: "Navegação",
    formulario: "Formulário",
    dados: "Dados e exibição",
    selecao: "Seleção",
    feedback: "Feedback",
    imagens: "Imagens e ícones",
    provedores: "Provedores",
  },
  api: {
    crumb: "API",
    pageTitle: (name) => `API do ${name}`,
    pageDescription: (name) => `API do ${name}: props, eventos, slots e partes, gerada dos tipos.`,
    sections: "Seções da API",
    tabs: { props: "Props", events: "Eventos", slots: "Slots", parts: "Partes" },
    filter: "Filtrar por nome",
    columns: {
      name: "Nome",
      type: "Tipo",
      default: "Padrão",
      description: "Descrição",
      usage: "Uso",
    },
    required: "obrigatória",
    empty: {
      props: "Sem props próprias.",
      events: "Sem eventos próprios.",
      slots: "Sem slots: o conteúdo entra por children e pelas props.",
      parts: "Sem partes em classNames: o className vale na raiz.",
    },
    noMatch: "Nada com esse nome nesta seção.",
    inherits: (packages) =>
      `Repassa também ${packages
        .map((name) => (name === "react" ? "as props nativas do elemento" : `as props do ${name}`))
        .join(" e ")}.`,
  },
  componentDoc: {
    sections: {
      usage: "Uso",
      api: "API",
      anatomy: "Anatomia",
      guide: "Guia",
      props: "Props",
      events: "Eventos",
      slots: "Slots",
      examples: "Exemplos",
      a11y: "Acessibilidade",
    },
    copyImport: "Copiar o import",
    apiFallback: "Props, eventos, slots e partes.",
    whenToUse: "Quando usar e quando não usar",
    a11y: { keys: "Teclas", action: "O que faz" },
    playground: {
      preview: "Componente ao vivo",
      options: "Opções",
      moreOptions: (props) => `Mais opções (${props.join(", ")})`,
      code: "Código",
    },
    example: {
      toolbar: (title) => `Exemplo: ${title}`,
      themeTo: { dark: "Ver este exemplo no escuro", light: "Ver este exemplo no claro" },
      width: "Largura do exemplo",
      widths: { mobile: "Celular, 390", tablet: "Tablet, 820", desktop: "Desktop" },
      showCode: "Ver código",
      hideCode: "Esconder código",
      restore: "Restaurar o exemplo",
      files: "Arquivos do exemplo",
      frame: (title, width) => `${title}, na largura ${width}`,
      loading: "Carregando o exemplo",
    },
    anatomy: {
      figure: (name) => `${name} com as partes numeradas`,
      otherStates: "Em outros estados:",
      root: "Raiz",
    },
  },
};
