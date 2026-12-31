import type { ContrastArea } from "@geminexus/reactify/foundations/contrast";
import type { KitIconName } from "@geminexus/reactify/lib/icons";

import type { DocSectionKey } from "../doc/define";
import type { ComponentGroupId, SectionGroupId, SectionId } from "../lib/sections";
import type { ExampleWidth } from "../page/example-target";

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
  /** Nome da moldura da tabela do texto corrido quando ela rola (parada de Tab). */
  tableRegion: string;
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
  /** As seções da página inicial, abaixo do herói. */
  homePage: HomeMessages;
  /** Os blocos vivos das páginas de Estilos. */
  foundations: FoundationsMessages;
  /** A lista "Todos os componentes". */
  catalog: {
    /** Marca da peça sem página de componente (o link leva à API). */
    apiOnly: string;
    /** A linha da peça coberta por outra página ("Em Campos de texto"). */
    memberOf: (title: string) => string;
  };
  sections: Record<SectionId, string>;
  /** As categorias de Componentes e os grupos das outras seções (Receitas). */
  groups: Record<ComponentGroupId | SectionGroupId, string>;
  /** A página de API de uma peça (`/api/<Nome>`). */
  api: {
    /** Último item da trilha. */
    crumb: string;
    /** Título da aba do navegador (o `h1` fica só com o nome da peça). */
    pageTitle: (name: string) => string;
    /** Frase da página (`<meta name="description">`). */
    pageDescription: (name: string) => string;
    /** Título da API de uma exportação dentro de outra página (a família de primitivos). */
    heading: (name: string) => string;
    /** Nome da lista de abas, com a peça (duas tabelas na página não repetem o nome). */
    sectionsOf: (name: string) => string;
    tabs: Record<ApiSection, string>;
    /** O texto de dentro do filtro. */
    filter: string;
    /** O rótulo do filtro, com a peça. */
    filterOf: (name: string) => string;
    columns: {
      name: string;
      type: string;
      default: string;
      description: string;
      usage: string;
      /** Os `data-*` da parte (aba Partes). */
      states: string;
    };
    required: string;
    /** Aviso no topo das props quando nenhuma é obrigatória. */
    allOptional: string;
    /** A prop aceita valor por breakpoint (`responsive` do `ApiDoc`). */
    responsive: string;
    /** Seção sem nenhum item. */
    empty: Record<ApiSection, string>;
    /** O filtro não achou nada na seção aberta. */
    noMatch: string;
    /** De onde vêm as props repassadas (`inherits`: `react`, `@base-ui/react`). */
    inherits: (packages: readonly string[]) => string;
    /** Os tipos do kit: a prévia na tabela e a página de cada um (`/api/tipos/<Nome>`). */
    types: {
      /** A prévia esperando o JSON do tipo. */
      loading: string;
      /** O item da trilha antes do nome do tipo. */
      crumb: string;
      pageTitle: (name: string) => string;
      pageDescription: (name: string) => string;
      /** O título do bloco da definição. */
      definition: string;
      /** As peças que citam o tipo. */
      usedIn: string;
      /** Os tipos cuja definição cita este. */
      usedByTypes: string;
      /** O tipo que o kit não exporta (entra porque um tipo público o cita). */
      internal: string;
      /** Primitivo: não tem página de API própria (fica na família). */
      primitive: (name: string) => string;
    };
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
  /** A linha do guia do agente (qual peça usar para quê), com o link já com a base. */
  agentGuide: (href: string) => string;
  /** A seção das páginas de API no `llms.txt`. */
  api: string;
  /** O link do JSON na página de API em Markdown. */
  apiJson: (href: string) => string;
  /** A seção das páginas de tipo no `llms.txt`. */
  types: string;
  /** A linha dos tipos do kit que a API cita, com os links já montados. */
  typesCited: (links: string) => string;
  /**
   * Onde ficam os JSON da API: o molde da peça e o do primitivo (com
   * `<Nome>`) e o índice, já com a base do build.
   */
  apiJsonFiles: (links: { component: string; primitive: string; index: string }) => string;
  /** Onde fica o JSON de cada tipo do kit (o molde, com `<chave>`). */
  typesJson: (pattern: string) => string;
}

/** A página inicial: instalação, os dois jeitos de montar, categorias e agentes. */
export interface HomeMessages {
  /** Nome do comando de instalação, para o leitor de tela. */
  install: string;
  copyInstall: string;
  /** Abaixo do comando: o que falta além do pacote, com o link para a Instalação. */
  installRest: string;
  installGuide: string;
  modes: {
    title: string;
    body: string;
    /** Título do painel de código por configuração (`FormBuilder`). */
    byConfig: string;
    /** Título do painel de código peça por peça (campos convencionais). */
    byPiece: string;
    /** Título da tela montada. */
    result: string;
  };
  categories: { title: string; all: string };
  agents: {
    title: string;
    body: string;
    /** O que é cada arquivo da lista. */
    files: { index: string; full: string; api: string };
  };
}

/** Os rótulos dos blocos vivos de Estilos (a página de Cor). */
export interface FoundationsMessages {
  color: {
    /** Nome do grupo de escolha da marca. */
    brandPicker: string;
    /** O arquivo do trecho de CSS da marca. */
    brandFile: string;
    /** O anel de foco desenhado na amostra da marca. */
    focusRing: string;
    contrast: {
      /** O botão que abre a lista recolhida (`count` já formatado). */
      show: (count: string) => string;
      columns: { sample: string; pair: string; ratio: string; level: string };
      /** Texto da amostra de um par de texto. */
      sampleText: string;
      /** "`fg` sobre `bg`". */
      over: string;
      passes: string;
      fails: string;
      /** O mínimo do par, já formatado (`4,5`). */
      minimum: (min: string) => string;
      areas: Record<ContrastArea, string>;
    };
  };
  /** Os blocos da página de Ícones (`recursos/icones.mdx`). */
  icons: {
    /** Rótulo da busca do catálogo. */
    search: string;
    searchPlaceholder: string;
    /** Quantos ícones a busca achou. */
    count: (count: number) => string;
    /** As colunas da tabela de papéis. */
    columns: { key: string; standard: string; where: string };
    /** Onde cada papel de `KitIcons` aparece. */
    roles: Record<KitIconName, string>;
  };
  /** As colunas da tabela de tokens da página de Movimento (`estilos/motion.mdx`). */
  motion: { token: string; value: string };
  /** O quadro de props da página de Vocabulário (`conceitos/vocabulario.mdx`). */
  vocabulary: {
    /** O nome de cada grupo de escolha do quadro. */
    pickers: { variant: string; color: string; density: string; rounded: string };
    /** Nome da área com as peças desenhadas pelas escolhas. */
    preview: string;
    /** Os textos das peças de amostra. */
    sample: { action: string; chip: string; cardTitle: string; cardBody: string };
    /** O título do trecho de código das escolhas. */
    code: string;
    /** Nome da tabela de tons e variantes quando ela rola de lado. */
    grid: string;
  };
  /** O inspetor do `render` da página de Composição (`conceitos/composicao.mdx`). */
  composition: {
    /** Nome da tabela. */
    caption: string;
    columns: { written: string; element: string; dom: string };
    /** O rótulo do botão de amostra. */
    sample: string;
    /** Antes de o navegador desenhar (HTML pré-renderizado). */
    pending: string;
  };
}

/** A página de um componente (`ComponentDocPage`) e as peças dela. */
export interface ComponentDocMessages {
  /** Os títulos das seções, na ordem fixa. */
  sections: Record<DocSectionKey, string>;
  copyImport: string;
  /** Sem `ApiDoc` com descrição. */
  apiFallback: string;
  /** O resumo recolhido no fim da página. */
  whenToUse: string;
  /** O link de um membro (seção Peças) para a página de API dele. */
  apiOf: (name: string) => string;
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
    /**
     * O nome da largura sem os pixels, no título do `iframe`: abaixo de `md`
     * o quadro ocupa a coluna e não tem a largura do botão.
     */
    widthNames: Record<ExampleWidth, string>;
    showCode: string;
    hideCode: string;
    restore: string;
    /** O link que abre o exemplo sozinho numa aba, na largura da janela. */
    openInNewTab: string;
    /** Nome das abas dos arquivos. */
    files: string;
    /** Título do `iframe` na largura escolhida. */
    frame: (title: string, width: string) => string;
    /** Nome do quadro de app quando ele rola (parada de Tab para rolar pelo teclado). */
    scrollRegion: string;
    /**
     * Nome da faixa que rola de lado quando o quadro (Celular, Tablet) passa da
     * coluna: diferente do título do `iframe`, que é o do exemplo.
     */
    frameStrip: (width: string) => string;
    loading: string;
  };
  anatomy: {
    /** Nome da peça desenhada com as partes marcadas. */
    figure: (name: string) => string;
    /** Partes que o estado desenhado não mostra. */
    otherStates: string;
    /** Nome da raiz na legenda (a parte de `className`). */
    root: string;
    /** O rótulo dos `data-*` de cada parte na legenda. */
    states: string;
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
    agentGuide: (href) =>
      `Para escolher a peça: o [guia do agente](${href}) diz qual componente usar para quê, com o import e um exemplo mínimo de cada um.`,
    api: "API",
    apiJson: (href) => `A mesma API em JSON: [${href}](${href}).`,
    types: "Tipos",
    typesCited: (links) => `Tipos do kit citados: ${links}.`,
    apiJsonFiles: ({ component, primitive, index }) =>
      `A API de cada peça também sai em JSON: \`${component}\` para os componentes e \`${primitive}\` para os primitivos (que não têm página própria). O índice [${index}](${index}) lista os nomes (\`components\`, \`primitives\`, \`types\`) e traz \`version\`, que muda quando o formato do JSON quebra.`,
    typesJson: (pattern) =>
      `Cada tipo do kit citado tem a definição em JSON em \`${pattern}\`, com a chave tirada de \`types\` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também \`resolvedType\`, com os valores.`,
  },
  toggleTheme: "Alternar tema claro e escuro",
  onThisPage: "Nesta página",
  tableRegion: "Tabela com rolagem lateral",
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
  homePage: {
    install: "Comando de instalação",
    copyInstall: "Copiar o comando",
    installRest: "Depois, as fontes, o tema e o provider:",
    installGuide: "veja a Instalação",
    modes: {
      title: "Schema-driven ou convencional",
      body: "A mesma tela dos dois jeitos. O FormBuilder e os campos soltos usam o mesmo renderizador: o visual e a validação são iguais.",
      byConfig: "Por configuração",
      byPiece: "Peça por peça",
      result: "Resultado",
    },
    categories: { title: "Componentes por categoria", all: "Todos os componentes" },
    agents: {
      title: "Feito para agentes também",
      body: "Cada página tem versão em texto, gerada do mesmo dado. O agente não chuta import nem prop.",
      files: {
        index: "Índice da doc, com link para cada página em Markdown",
        full: "A doc inteira num arquivo",
        api: "Props, eventos, slots e partes de cada peça, em JSON",
      },
    },
  },
  foundations: {
    color: {
      brandPicker: "Cor da marca",
      brandFile: "app.css",
      focusRing: "Anel de foco",
      contrast: {
        show: (count) => `Ver os ${count} pares e a razão de cada um`,
        columns: { sample: "Amostra", pair: "Par", ratio: "Razão", level: "AA" },
        sampleText: "Texto de exemplo",
        over: "sobre",
        passes: "AA",
        fails: "Abaixo do AA",
        minimum: (min) => `mín. ${min}:1`,
        areas: {
          surfaces: "Texto e superfícies",
          action: "Primária e erro",
          focus: "Marca, foco e bordas de campo",
          sidebar: "Barra lateral",
          states: "Estados",
          tones: "Tons sólidos e contornos",
        },
      },
    },
    icons: {
      search: "Buscar ícone por nome ou uso",
      searchPlaceholder: "Ex.: excluir, data, Chevron",
      count: (count) => (count === 1 ? "1 ícone" : `${count} ícones`),
      columns: { key: "Chave", standard: "Padrão", where: "Onde aparece" },
      roles: {
        close: "Fechar ou dispensar: Dialog, painel, Alert, Toast, Chip, arquivo.",
        clear: "Limpar o valor ou a seleção: campos, Autocomplete, seleção da tabela.",
        check: "Escolhido: Checkbox, opções, menus, passo concluído, sucesso do Button.",
        loading: "Carregando (o kit gira): Button, Toast, QueryState, Spinner.",
        dropdown: "Abrir a lista: Select, Autocomplete, mês e ano do calendário.",
        expand: "Abrir e fechar um trecho (o kit gira): seção, linha da tabela.",
        prev: "Anterior: Pagination, mês do calendário, rolar as abas.",
        next: "Próximo: Pagination, mês do calendário, rolar as abas.",
        first: "Primeira página: Pagination com bordas.",
        last: "Última página: Pagination com bordas.",
        scrollUp: "Rolar a lista do Select para cima.",
        scrollDown: "Rolar a lista do Select para baixo.",
        scrollToEnd: "Voltar ao fim da conversa.",
        separator: "Entre itens de uma sequência: Breadcrumbs, Stepper.",
        submenu: "Abrir o submenu.",
        more: "Mais ações ou itens escondidos: ActionMenu, Breadcrumbs, Pagination.",
        search: "Busca da CommandPalette.",
        copy: "Copiar (CodeBlock).",
        menu: "Abrir a navegação no celular (AppBar e o Mais da BottomNav).",
        sidebar: "Abrir e fechar a barra lateral.",
        pin: "Fixar o rail da Drawer aberto.",
        info: "Tom informativo: Alert, Toast.",
        success: "Tom de sucesso: Alert, Toast.",
        warning: "Tom de atenção: Alert, Toast, ação destrutiva do menu.",
        danger: "Tom de erro: Alert, Toast, erro do QueryState.",
        fieldError: "Erro de um campo ou de um arquivo.",
        file: "Arquivo sem miniatura.",
        upload: "Área de soltar arquivos.",
        retry: "Tentar de novo o envio de um arquivo.",
        show: "Mostrar o segredo.",
        hide: "Esconder o segredo.",
        increment: "Somar um passo no campo de número.",
        decrement: "Tirar um passo no campo de número.",
        add: "Adicionar um item (seção repetível).",
        delete: "Excluir ou descartar.",
        moveUp: "Subir um item (seção repetível ordenável).",
        moveDown: "Descer um item (seção repetível ordenável).",
        calendar: "Abrir o calendário.",
        clock: "Abrir a lista de horários.",
        eyeDropper: "Pegar uma cor da tela, no campo de cor.",
        sortAscending: "Coluna em ordem crescente.",
        sortDescending: "Coluna em ordem decrescente.",
        sortable: "Coluna que ordena, ainda sem ordem.",
        dragHandle: "Alça que arrasta o cartão do Kanban no toque.",
        columns: "Menu de colunas da tabela.",
        clearFilters: "Limpar os filtros.",
        filter: "Abrir o painel de filtros.",
        external: "Seta do link que abre em nova aba (Link).",
        trendUp: "Variação para cima (Metric).",
        trendDown: "Variação para baixo (Metric).",
        trendFlat: "Sem variação (Metric).",
        forbidden: "Sem acesso (QueryState).",
        offline: "Sem conexão (erro offline do QueryState).",
        notFound: "Item não encontrado (erro notFound do QueryState).",
        maintenance: "Em manutenção (ErrorPage).",
        hint: "Ajuda de um rótulo, num tooltip: hint da coluna da DataTable.",
        user: "Reserva do Avatar sem imagem nem nome.",
        image: "Reserva da Image sem src ou com erro.",
        themeLight: "Tema claro em vigor (ThemeToggle).",
        themeDark: "Tema escuro em vigor (ThemeToggle).",
        themeSystem: "Tema do aparelho em vigor (ThemeToggle, modo cycle).",
        star: "A estrela da nota (Rating).",
        play: "Retoma a troca automática (Carousel).",
        pause: "Pausa a troca automática (Carousel).",
        send: "Envia a mensagem (Chat).",
        stop: "Para a resposta em curso (Chat).",
        attach: "Anexa um arquivo à mensagem (Chat).",
        zoomIn: "Aproxima a imagem (Lightbox).",
        zoomOut: "Afasta a imagem (Lightbox).",
        zoomReset: "Volta a imagem ao ajuste à tela (Lightbox).",
      },
    },
    motion: { token: "Token", value: "Valor" },
    vocabulary: {
      pickers: {
        variant: "Variante",
        color: "Cor",
        density: "Densidade",
        rounded: "Arredondamento",
      },
      preview: "Peças com as props escolhidas",
      sample: {
        action: "Emitir fatura",
        chip: "Só as pagas",
        cardTitle: "Fatura 0042",
        cardBody: "Papelaria Modelo · vence em 10 de dezembro",
      },
      code: "As props escolhidas",
      grid: "Tons e variantes, role para os lados",
    },
    composition: {
      caption: "O mesmo Button em três elementos",
      columns: { written: "Você escreve", element: "Na tela", dom: "Vai para o DOM" },
      sample: "Ver pedido 4821",
      pending: "…",
    },
  },
  catalog: { apiOnly: "API", memberOf: (title) => `Em ${title}` },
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
    apresentacao: "Apresentação",
    provedores: "Provedores",
    receitas: "Receitas",
  },
  api: {
    crumb: "API",
    pageTitle: (name) => `API do ${name}`,
    pageDescription: (name) => `API do ${name}: props, eventos, slots e partes, gerada dos tipos.`,
    heading: (name) => `API do ${name}`,
    sectionsOf: (name) => `Seções da API do ${name}`,
    tabs: { props: "Props", events: "Eventos", slots: "Slots", parts: "Partes" },
    filter: "Filtrar por nome",
    filterOf: (name) => `Filtrar a API do ${name} por nome`,
    columns: {
      name: "Nome",
      type: "Tipo",
      default: "Padrão",
      description: "Descrição",
      usage: "Uso",
      states: "Estados",
    },
    required: "obrigatória",
    allOptional: "Todas as props são opcionais.",
    responsive: "aceita breakpoint",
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
    types: {
      loading: "Carregando o tipo…",
      crumb: "Tipos",
      pageTitle: (name) => `Tipo ${name}`,
      pageDescription: (name) => `O tipo ${name} do kit: a definição, o que diz e onde é usado.`,
      definition: "Definição",
      usedIn: "Usado em",
      usedByTypes: "Citado pelos tipos",
      internal:
        "Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.",
      primitive: (name) => `${name} (primitivo)`,
    },
  },
  componentDoc: {
    sections: {
      usage: "Uso",
      api: "API",
      anatomy: "Anatomia",
      members: "Peças",
      guide: "Guia",
      props: "Props",
      events: "Eventos",
      slots: "Slots",
      examples: "Exemplos",
      a11y: "Acessibilidade",
      related: "Veja também",
    },
    copyImport: "Copiar o import",
    apiFallback: "Props, eventos, slots e partes.",
    whenToUse: "Quando usar e quando não usar",
    apiOf: (name) => `API do ${name}`,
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
      widthNames: { mobile: "Celular", tablet: "Tablet", desktop: "Desktop" },
      showCode: "Ver código",
      hideCode: "Esconder código",
      restore: "Restaurar o exemplo",
      openInNewTab: "Abrir em nova aba",
      files: "Arquivos do exemplo",
      frame: (title, width) => `${title}, na largura ${width}`,
      scrollRegion: "Conteúdo do exemplo",
      frameStrip: (width) => `Quadro na largura ${width}, role para os lados`,
      loading: "Carregando o exemplo",
    },
    anatomy: {
      figure: (name) => `${name} com as partes numeradas`,
      otherStates: "Em outros estados:",
      root: "Raiz",
      states: "Estados:",
    },
  },
};
