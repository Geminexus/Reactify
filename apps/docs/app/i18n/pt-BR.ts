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
};
