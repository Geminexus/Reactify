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
  /** Atalho mostrado no botão de busca (Windows e Linux). */
  searchShortcut: string;
  /** O mesmo atalho no macOS e no iOS. */
  searchShortcutMac: string;
  /** A busca da doc (a `CommandPalette` com o índice do build). */
  searchPalette: SearchMessages;
  /** Os textos para agentes (`llms.txt` e os `.md`). */
  llms: LlmsMessages;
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

/** A busca da doc. */
export interface SearchMessages {
  /** Nome do diálogo, para o leitor de tela. */
  title: string;
  /** Como se usa o diálogo, para o leitor de tela. */
  description: string;
  placeholder: string;
  /** Grupo da busca vazia: as seções do site. */
  start: string;
  /** O grupo dos resultados das páginas de API. */
  apiGroup: string;
  /** Cabeçalho do grupo quando a busca não acha nada (o texto buscado segue no campo). */
  noResults: string;
  /**
   * O que o leitor de tela ouve quando a busca termina (`count` já formatado).
   * Leva o termo buscado: duas buscas com o mesmo total mudam o texto e são
   * anunciadas de novo.
   */
  resultsCount: (total: number, count: string, query: string) => string;
  /** O link para a lista de todas as peças. */
  allComponents: string;
  /** O grupo do aviso, quando a busca não funciona. */
  unavailable: string;
  /** No `docs:up` (dev) não há índice: o aviso e o porquê. */
  devOnly: string;
  devOnlyReason: string;
  /** O índice não carregou (rede, build sem Pagefind). */
  failed: string;
  failedReason: string;
}

/** Os textos para agentes de IA (`llms.txt`, `llms-full.txt`, `llms-components.txt`). */
export interface LlmsMessages {
  /** A frase do site, no `>` do `llms.txt`. */
  summary: string;
  /**
   * O parágrafo que explica os arquivos. Os links e o `example` (o `.md` de
   * uma página, para mostrar o formato) já vêm com a base do build.
   */
  intro: (links: { full: string; components: string; example: string }) => string;
  /** A seção das páginas de API no `llms.txt`. */
  api: string;
  /** O link do JSON na página de API em Markdown. */
  apiJson: (href: string) => string;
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
  searchShortcutMac: "⌘ K",
  searchPalette: {
    title: "Buscar na doc",
    description: "Digite para buscar nas páginas e na API; Enter abre o resultado.",
    placeholder: "Buscar páginas e API",
    start: "Seções",
    apiGroup: "API",
    noResults: "Nada encontrado",
    resultsCount: (total, count, query) =>
      total === 0
        ? `Nada encontrado para “${query}”`
        : `${total === 1 ? "1 resultado" : `${count} resultados`} para “${query}”`,
    allComponents: "Todos os componentes",
    unavailable: "Busca indisponível",
    devOnly: "A busca só funciona no site gerado",
    devOnlyReason: "No docs:up não há índice: gere com make docs:build e sirva build/client.",
    failed: "A busca não carregou",
    failedReason: "Recarregue a página e tente de novo.",
  },
  llms: {
    summary:
      "Kit de UI para React (@geminexus/reactify): casca, formulário, dados e feedback, com tema por tokens e customização em camadas.",
    intro: ({ full, components, example }) =>
      `Cada página tem a versão em Markdown no mesmo endereço, sem a barra final e com \`.md\` no fim (\`${example}\`). A doc inteira num arquivo: [llms-full.txt](${full}). Só os componentes: [llms-components.txt](${components}).`,
    api: "API",
    apiJson: (href) => `A mesma API em JSON: [${href}](${href}).`,
  },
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
