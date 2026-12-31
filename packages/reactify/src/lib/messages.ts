import type { KitMessages } from "./messages/types";

import { formatCount, formatPlural } from "./format";
import { builtInZodFallback } from "./zod-fallback";

export type { KitMessages, KitMessagesByLocale } from "./messages/types";

// As contagens das mensagens saem no idioma delas, não no `locale` do provider.
const ptBR = (value: number) => formatCount(value, "pt-BR");

// "1 pendente", "2 pendentes": o texto do contador de itens da navegação.
const navPending = (count: number) =>
  formatPlural(count, { 0: "# pendentes", one: "# pendente", other: "# pendentes" }, "pt-BR");

/**
 * As mensagens em pt-BR, o padrão do kit. Em inglês, `enUSMessages`
 * (`lib/messages/en-US`).
 */
export const defaultMessages: KitMessages = {
  loading: "Carregando",
  loadingData: "Carregando dados",
  refreshing: "Atualizando",
  retry: "Tentar de novo",
  treeLoadFailed: "Não foi possível carregar os itens.",
  loadError: "Não foi possível carregar",
  actionFailed: "Não foi possível concluir",
  emptyTitle: "Nenhum item",
  loadingMore: "Carregando mais itens…",
  loadMoreFailed: "Não foi possível carregar mais itens.",
  listEnd: "Não há mais itens.",
  scrollIndex: "Índice",
  readMore: "Ler mais",
  readLess: "Ler menos",
  noAccessTitle: "Sem acesso",
  noAccessDescription:
    "Você não tem permissão para ver isto. Peça acesso a quem administra o espaço.",
  offlineTitle: "Sem conexão",
  offlineHint: "Confira a internet e tente de novo.",
  networkErrorHint: "Verifique sua conexão e tente de novo.",
  serverErrorHint: "Tente de novo em instantes.",
  sessionExpiredTitle: "Sessão expirada",
  sessionExpiredHint: "Entre de novo para continuar.",
  notFoundTitle: "Não encontrado",
  notFoundHint: "O item pode ter sido removido ou o endereço mudou.",
  pageNotFoundTitle: "Página não encontrada",
  pageNotFoundDescription: "O endereço pode ter mudado ou a página foi removida.",
  pageErrorTitle: "Algo deu errado",
  maintenanceTitle: "Em manutenção",
  maintenanceDescription: "Estamos fazendo melhorias. Volte em instantes.",
  backToHome: "Voltar ao início",

  cancel: "Cancelar",
  close: "Fechar",
  back: "Voltar",
  next: "Próximo",
  skip: "Pular",
  submit: "Enviar",
  save: "Salvar",
  discard: "Descartar",
  saved: "Salvo",
  moreActions: "Mais ações",
  actionsOf: (name) => `Ações de ${name}`,
  moreOptionsOf: (label) => `Mais opções de ${label}`,
  accountOf: (name) => `Conta de ${name}`,
  noValue: "Sem valor",
  yes: "Sim",

  dismissAlert: "Dispensar aviso",
  closeNotification: "Fechar notificação",
  notifications: "Notificações",
  toastFallbackError: "Algo deu errado",

  dialogFullscreen: "Tela inteira",

  unsavedChangesLabel: "Alterações não salvas",
  unsavedChanges: "Há alterações não salvas.",
  changesSaved: "Alterações salvas",
  discardChangesTitle: "Descartar alterações?",
  discardChangesDescription: "O que você preencheu neste formulário vai se perder.",
  keepEditing: "Continuar editando",
  formSaveErrorTitle: "Não foi possível salvar",
  formSubmitError: "Não foi possível salvar. Tente de novo em instantes.",
  formLoadErrorTitle: "Não foi possível carregar os dados",
  formLoadErrorDescription: "Confira a conexão e tente de novo.",

  required: "Preencha este campo.",
  chooseAtLeastOne: "Escolha ao menos uma opção.",
  mustCheck: "Marque para continuar.",
  chooseOneOption: "Escolha uma das opções.",
  minLength: (min, count) =>
    formatPlural(
      count,
      { one: `Use ao menos ${min} caractere.`, other: `Use ao menos ${min} caracteres.` },
      "pt-BR",
    ),
  minItems: (min, count) =>
    formatPlural(
      count,
      { one: `Escolha ao menos ${min} opção.`, other: `Escolha ao menos ${min} opções.` },
      "pt-BR",
    ),
  minValue: (min) => `Use um valor a partir de ${min}.`,
  greaterThan: (min) => `Use um valor maior que ${min}.`,
  maxLength: (max, count) =>
    formatPlural(
      count,
      {
        0: `Use no máximo ${max} caracteres.`,
        one: `Use no máximo ${max} caractere.`,
        other: `Use no máximo ${max} caracteres.`,
      },
      "pt-BR",
    ),
  maxItems: (max, count) =>
    formatPlural(
      count,
      {
        0: `Escolha no máximo ${max} opções.`,
        one: `Escolha no máximo ${max} opção.`,
        other: `Escolha no máximo ${max} opções.`,
      },
      "pt-BR",
    ),
  maxValue: (max) => `Use um valor até ${max}.`,
  lessThan: (max) => `Use um valor menor que ${max}.`,

  selectPlaceholder: "Escolha uma opção",
  selectedMore: (labels, more) => `${labels} +${more}`,
  datePartLetters: (part) => ({ day: "dd", month: "mm", year: "aaaa" })[part],
  dateRange: (from, to) => `${from} – ${to}`,
  dateInvalid: (pattern) => `Digite uma data válida, no formato ${pattern}.`,
  invalidDate: "Digite uma data válida.",
  invalidCpf: "Digite um CPF válido.",
  invalidCnpj: "Digite um CNPJ válido.",
  invalidPhone: "Digite um telefone válido.",
  invalidCep: "Digite um CEP válido.",
  invalidEmail: "Digite um e-mail válido.",
  dateMin: (min) => `Use uma data a partir de ${min}.`,
  dateMax: (max) => `Use uma data até ${max}.`,
  dateUnavailable: "Esta data não está disponível. Escolha outra.",
  openCalendar: "Abrir calendário",
  dateRangePresets: "Atalhos de período",
  dateRangePresetLabel: (preset) =>
    ({
      today: "Hoje",
      yesterday: "Ontem",
      last7Days: "Últimos 7 dias",
      last30Days: "Últimos 30 dias",
      thisMonth: "Este mês",
      lastMonth: "Mês passado",
      thisYear: "Este ano",
    })[preset],
  dateTimeInvalid: (pattern) => `Digite data e hora válidas, no formato ${pattern}.`,
  dateTimeMin: (min) => `Use data e hora a partir de ${min}.`,
  dateTimeMax: (max) => `Use data e hora até ${max}.`,
  openDateTimePicker: "Abrir calendário e horários",
  timePartLetters: (part) => ({ hour: "hh", minute: "mm", second: "ss" })[part],
  timeInvalid: (pattern) => `Digite um horário válido, no formato ${pattern}.`,
  timeMin: (min) => `Use um horário a partir de ${min}.`,
  timeMax: (max) => `Use um horário até ${max}.`,
  openTimeOptions: "Abrir horários",
  colorInvalid: "Digite uma cor válida, como #1D4ED8.",
  colorNotInSwatches: "Escolha uma das cores da paleta.",
  openColorPicker: "Escolher cor",
  colorArea: "Saturação e brilho",
  colorAreaValue: (saturation, brightness) => `Saturação ${saturation}%, brilho ${brightness}%`,
  colorHue: "Matiz",
  colorAlpha: "Opacidade",
  colorSwatches: "Paleta",
  colorEyeDropper: "Pegar uma cor da tela",
  lightbox: "Imagem ampliada",
  imageCompare: "Comparar antes e depois",
  imageCompareBefore: "Antes",
  imageCompareAfter: "Depois",
  imageCompareValue: (before) => `${before}% de antes, ${100 - before}% de depois`,
  tour: "Passeio guiado",
  tourCounter: (current, total) => `${current} de ${total}`,
  tourFinish: "Concluir",
  splitLayoutResize: "Redimensionar a lateral",
  splitLayoutCollapse: "Recolher a lateral",
  splitLayoutExpand: "Mostrar a lateral",
  listReorderHandle: (item) => (item ? `Reordenar ${item}` : "Reordenar o item"),
  listReorderGrabbed: (item, position, total) =>
    `${item} pego. Posição ${ptBR(position)} de ${ptBR(total)}. Use as setas para mover, espaço para soltar e Esc para cancelar.`,
  listReorderMoved: (item, position, total) =>
    `${item}: posição ${ptBR(position)} de ${ptBR(total)}.`,
  listReorderDropped: (item, position, total) =>
    `${item} solto na posição ${ptBR(position)} de ${ptBR(total)}.`,
  listReorderCanceled: (item) => `Movimento cancelado. ${item} voltou ao lugar.`,
  transferAvailable: "Disponíveis",
  transferChosen: "Escolhidos",
  transferSelectAll: (title) => `Marcar todos de ${title}`,
  transferCount: (checked, total) =>
    checked > 0
      ? `${ptBR(checked)} de ${ptBR(total)}`
      : formatPlural(total, { 0: "# itens", one: "# item", other: "# itens" }, "pt-BR"),
  transferMoveTo: (title) => `Mover os marcados para ${title}`,
  transferMoved: (count, title) =>
    formatPlural(
      count,
      { one: `# item movido para ${title}`, other: `# itens movidos para ${title}` },
      "pt-BR",
    ),
  transferNothingChecked: (title) => `Marque itens em ${title} para mover`,
  transferMaxReached: (max) =>
    formatPlural(
      max,
      { one: "O limite é de # escolhido", other: "O limite é de # escolhidos" },
      "pt-BR",
    ),
  transferSearch: (title) => `Buscar em ${title}`,
  transferHiddenChecked: (count) =>
    formatPlural(
      count,
      { one: "# marcado fora da busca", other: "# marcados fora da busca" },
      "pt-BR",
    ),
  transferEmptyAvailable: "Nada disponível.",
  transferEmptyChosen: "Nada escolhido.",
  kanbanInstructions: "Aperte espaço para pegar o cartão e mover com as setas.",
  kanbanGrabbed: (card, column, position, total) =>
    `${card} pego. Coluna ${column}, posição ${ptBR(position)} de ${ptBR(total)}. Use as setas para mover, espaço para soltar e Esc para cancelar.`,
  kanbanMoved: (card, column, position, total) =>
    `${card}: coluna ${column}, posição ${ptBR(position)} de ${ptBR(total)}.`,
  kanbanDropped: (card, column, position, total) =>
    `${card} solto na coluna ${column}, posição ${ptBR(position)} de ${ptBR(total)}.`,
  kanbanCanceled: (card) => `Movimento cancelado. ${card} voltou ao lugar.`,
  kanbanColumnEmpty: "Nenhum cartão",
  kanbanColumnCount: (count, limit) =>
    limit === undefined
      ? `Cartões: ${ptBR(count)}`
      : `Cartões: ${ptBR(count)}, limite de ${ptBR(limit)}`,
  zoomImage: (alt) => (alt ? `Ampliar: ${alt}` : "Ampliar a imagem"),
  tagsPlaceholder: "Digite e pressione Enter",
  mentionsSuggestions: "Sugestões de menção",
  tagAdded: (tag) => `${tag} adicionada`,
  tagRemoved: (tag) => `${tag} removida`,
  tagDuplicate: (tag) => `“${tag}” já está na lista.`,
  tagInvalid: (tag) => `“${tag}” não é um valor válido.`,
  tagNotAllowed: (tag) => `“${tag}” não está entre as opções.`,
  tagsMax: (max, count) =>
    formatPlural(
      count,
      { one: `Use no máximo ${max} etiqueta.`, other: `Use no máximo ${max} etiquetas.` },
      "pt-BR",
    ),
  calendarMonths: (year) => `Meses de ${year}`,
  calendarYears: (from, to) => `Anos de ${from} a ${to}`,
  calendarPreviousYear: "Ano anterior",
  calendarNextYear: "Próximo ano",
  calendarPreviousYears: "Anos anteriores",
  calendarNextYears: "Próximos anos",
  searchPlaceholder: "Digite para buscar",
  searching: "Buscando…",
  searchError: "Não foi possível buscar. Digite de novo para tentar.",
  searchNoSuggestions: (text) => `Nenhuma sugestão. Aperte Enter para buscar “${text}”.`,
  suggestionCount: (count, rawCount) =>
    formatPlural(rawCount, { one: `${count} sugestão`, other: `${count} sugestões` }, "pt-BR"),
  nothingFound: "Nada encontrado.",
  createOption: (text) => `Criar “${text}”`,
  removeOption: (label) => `Remover ${label}`,
  moreChosen: (count) => `+${count}, mostrar mais escolhas`,
  searchTooShort: (min, count) =>
    formatPlural(
      count,
      {
        one: `Digite ao menos ${min} letra para buscar.`,
        other: `Digite ao menos ${min} letras para buscar.`,
      },
      "pt-BR",
    ),
  clearInput: "Limpar",
  optionalMark: "opcional",
  selectAllOptions: "Marcar todas",
  optionsChecked: (checked, total, count) =>
    formatPlural(
      count,
      {
        0: `${checked} de ${total} marcadas`,
        one: `${checked} de ${total} marcada`,
        other: `${checked} de ${total} marcadas`,
      },
      "pt-BR",
    ),
  characterCount: (count, max) => (max === undefined ? ptBR(count) : `${ptBR(count)}/${ptBR(max)}`),
  counterOver: (max) =>
    formatPlural(
      max,
      {
        0: "Acima do limite de # caracteres",
        one: "Acima do limite de # caractere",
        other: "Acima do limite de # caracteres",
      },
      "pt-BR",
    ),
  openOptions: "Abrir opções",
  decrease: "Diminuir",
  increase: "Aumentar",
  otpDigit: (position, length) => `Dígito ${position} de ${length}`,
  rangeMin: "Mínimo",
  rangeMax: "Máximo",
  secretReveal: "Mostrar valor",
  fileDropPrompt: (multiple) =>
    multiple
      ? "Solte os arquivos aqui ou clique para escolher"
      : "Solte o arquivo aqui ou clique para escolher",
  fileDropActive: "Solte para adicionar",
  fileList: "Arquivos",
  fileChoose: (multiple) => (multiple ? "Escolher arquivos" : "Escolher arquivo"),
  fileNone: "Nenhum arquivo",
  removeFile: (name) => `Remover ${name}`,
  fileTooLarge: (max) => `Maior que o limite de ${max}.`,
  fileTypeNotAccepted: (accept) => `Tipo não aceito. Use ${accept}.`,
  fileTooMany: (max) =>
    formatPlural(
      max,
      {
        0: "Envie no máximo # arquivos.",
        one: "Envie só um arquivo.",
        other: "Envie no máximo # arquivos.",
      },
      "pt-BR",
    ),
  fileUploading: (name) => `Enviando ${name}`,
  fileUploadFailed: "Não foi possível enviar.",
  fileUploadPending: "Espere o envio dos arquivos terminar.",
  fileUploadNotSent: "Há arquivos que não foram enviados. Tente de novo ou remova-os.",
  moreErrors: (count) =>
    formatPlural(count, { 0: "Mais # erros", one: "Mais # erro", other: "Mais # erros" }, "pt-BR"),
  moreErrorsTitle: "Outros erros",
  addItem: "Adicionar",
  removeItem: (title) => `Remover ${title}`,
  moveItemUp: (title) => `Mover ${title} para cima`,
  moveItemDown: (title) => `Mover ${title} para baixo`,
  repeatItemTitle: (position) => `Item ${ptBR(position)}`,

  filters: "Filtros",
  appliedFilters: "Filtros aplicados",
  removeFilter: (label) => `Remover filtro ${label}`,
  clearFilters: "Limpar filtros",
  search: "Buscar",
  faqSearch: "Buscar nas perguntas",
  filtersActive: (count) =>
    formatPlural(count, { 0: "ativos", one: "ativo", other: "ativos" }, "pt-BR"),
  filtersClear: "Limpar",
  filtersApply: "Aplicar",
  filteredEmptyTitle: "Nada encontrado com esses filtros",
  filteredEmptyDescription: "Ajuste ou limpe os filtros para ver a lista inteira.",
  bulkActions: "Ações em lote",
  clearSelection: "Limpar seleção",
  selectAllOnPage: "Selecionar todas desta página",
  selectAllFiltered: (count) => `Selecionar os ${count}`,
  selectRow: (label) => `Selecionar ${label}`,
  sortBy: "Ordenar por",
  sortedAscending: "crescente",
  sortedDescending: "decrescente",
  selectedCount: (count) =>
    formatPlural(
      count,
      { 0: "# selecionadas", one: "# selecionada", other: "# selecionadas" },
      "pt-BR",
    ),
  pageRange: (from, to, total) => `${ptBR(from)}–${ptBR(to)} de ${ptBR(total)}`,
  rowsPerPage: "Itens por página",
  tableSummary: (total, filters) => {
    const items = formatPlural(total, { 0: "# itens", one: "# item", other: "# itens" }, "pt-BR");
    if (filters === 0) return items;
    const filterCount = formatPlural(
      filters,
      { 0: "# filtros", one: "# filtro", other: "# filtros" },
      "pt-BR",
    );
    return `${items} · ${filterCount}`;
  },
  columns: "Colunas",
  columnLockedName: "Abre o item: fica sempre à vista.",
  columnHint: (column) => `Sobre ${column}`,
  totals: "Totais",
  rowDetails: (label) => `Detalhes de ${label}`,
  rowDetailsShort: "Detalhes",
  rowClickHint: "Pressione Enter para abrir.",
  rowSelectHint: "Espaço seleciona.",
  rowNavigateHint: "Use as setas para mudar de linha.",
  rowActionsHint: "Seta para a direita leva ao menu de ações da linha.",
  selectionColumn: "Seleção",
  metricIncrease: (amount) => `aumento de ${amount}`,
  metricDecrease: (amount) => `queda de ${amount}`,
  metricNoChange: "sem variação",
  metricLoading: (label) => `Carregando ${label}`,

  chipClose: "Remover",
  chipCloseNamed: (label) => `Remover ${label}`,
  avatarMore: (count, rawCount) =>
    formatPlural(
      rawCount,
      { one: `Mais ${count} pessoa`, other: `Mais ${count} pessoas` },
      "pt-BR",
    ),
  unavailableReason: (reason) => `Indisponível: ${reason}`,
  externalImage: "Imagem externa",
  copyCode: "Copiar código",
  codeCopied: "Código copiado",
  copied: "Copiado",
  copy: "Copiar",
  themeToggle: "Trocar o tema",
  themeToLight: "Mudar para o tema claro",
  themeToDark: "Mudar para o tema escuro",
  themeToSystem: "Usar o tema do aparelho",
  rating: "Nota",
  ratingValue: (value, max) => `${value} de ${max}`,
  ratingOption: (count) => formatPlural(count, { one: "# estrela", other: "# estrelas" }, "pt-BR"),
  carouselRole: "carrossel",
  carouselSlideRole: "slide",
  carouselSlide: (index, count) => `${index} de ${count}`,
  carouselPosition: (first, last, count) =>
    first === last ? `Slide ${first} de ${count}` : `Slides ${first} a ${last} de ${count}`,
  carouselCounter: (page, count) => `${page} / ${count}`,
  carouselPrevious: "Slide anterior",
  carouselNext: "Próximo slide",
  carouselSlides: "Slides",
  carouselPages: "Escolher slide",
  carouselPause: "Pausar a troca automática",
  carouselPlay: "Retomar a troca automática",
  chartEmpty: "Sem dados para mostrar",
  chartCategory: "Categoria",
  chartValue: "Valor",
  chartTotal: "Total",
  chartShare: "Participação",
  chartKeyboardHint: "Use as setas para percorrer os valores.",
  pricingFree: "Grátis",
  pricingFeatured: "Mais escolhido",
  pricingNotIncluded: "Não inclui:",
  pricingPreviousPrice: "De",
  pricingComparisonIncluded: "Incluído",
  pricingComparisonNotIncluded: "Não incluído",
  pricingComparisonPlan: "Plano",
  pricingComparisonFeature: "Recurso",
  copyFailed: "Não foi possível copiar",
  codeBlock: (language) => (language ? `Código ${language}` : "Código"),
  scrollToStart: "Rolar até o começo",
  scrollToEnd: "Rolar até o fim",

  breadcrumbs: "Trilha de navegação",
  breadcrumbsHidden: (count) =>
    formatPlural(
      count,
      {
        0: "Mostrar # níveis ocultos",
        one: "Mostrar # nível oculto",
        other: "Mostrar # níveis ocultos",
      },
      "pt-BR",
    ),
  pagination: "Paginação",
  previousPage: "Página anterior",
  nextPage: "Próxima página",
  previousPageShort: "Anterior",
  nextPageShort: "Próxima",
  pageNumber: (page) => `Página ${page}`,
  pageOf: (page, pageCount) => `Página ${page} de ${pageCount}`,
  pageOfShort: (page, pageCount) => `${page} de ${pageCount}`,
  firstPage: "Primeira página",
  lastPage: "Última página",
  morePages: "Mais páginas",
  steps: "Etapas",
  stepDone: "concluída",
  stepCurrent: "em andamento",
  stepUpcoming: "pendente",
  stepError: "com erro",
  stepDisabled: "indisponível",
  stepOptional: "Opcional",
  stepperBack: "Voltar",
  stepperNext: "Continuar",
  stepperFinish: "Concluir",
  tabsScrollPrevious: "Abas anteriores",
  tabsScrollNext: "Próximas abas",
  tabWithCount: (label, count) => `${label}, ${count}`,
  commandPaletteTitle: "Paleta de comandos",
  commandPaletteDescription: "Busque uma ação e tecle Enter para executar.",
  commandPalettePlaceholder: "Buscar ação…",
  commandPaletteEmpty: "Nenhuma ação encontrada.",
  commandPaletteRecent: "Recentes",
  commandPaletteSuggestions: "Sugestões",

  mainNavigation: "Navegação principal",
  footerNavigation: "Rodapé",
  opensInNewTab: "abre em nova aba",
  qrCode: "Código QR",
  qrCodeEmpty: "Sem conteúdo para o código",
  qrCodeTooLong: "Conteúdo longo demais para um código QR",
  openMenu: "Abrir menu",
  menubar: "Barra de menus",
  menubarMenu: "Menu",
  toggleSidebar: "Alternar menu lateral",
  sidebarTitle: "Menu lateral",
  sidebarDescription: "Mostra o menu lateral no celular.",
  skipToContent: "Pular para o conteúdo",
  splitLayoutMain: "Conteúdo principal",
  navMore: "Mais",
  navItemWithCount: (label, count) => `${label}, ${navPending(count)}`,
  navItemCount: navPending,
  navItemTotal: ptBR,
  pinNavigation: "Fixar menu",
  unpinNavigation: "Soltar menu",

  scrollableTable: "Tabela com rolagem lateral",
  scrollableRegion: "Área com rolagem",
  scrollRowPrevious: "Itens anteriores",
  scrollRowNext: "Próximos itens",

  questionnaireProgressLabel: "Progresso do questionário",
  questionnaireProgress: (current, total) => `Pergunta ${ptBR(current)} de ${ptBR(total)}`,
  questionnaireAnswerRequired: "Escolha uma resposta para continuar.",
  questionnaireAnswerOrSkip: "Escolha uma resposta ou pule a pergunta.",

  countdownUnit: (unit, count) =>
    formatPlural(
      count,
      {
        days: { 0: "dias", one: "dia", other: "dias" },
        hours: { 0: "horas", one: "hora", other: "horas" },
        minutes: { 0: "minutos", one: "minuto", other: "minutos" },
        seconds: { 0: "segundos", one: "segundo", other: "segundos" },
      }[unit],
      "pt-BR",
    ),
  countdownUnitShort: (unit, count) =>
    formatPlural(
      count,
      {
        days: { 0: "dias", one: "dia", other: "dias" },
        hours: { 0: "horas", one: "hora", other: "horas" },
        minutes: { other: "min" },
        seconds: { other: "seg" },
      }[unit],
      "pt-BR",
    ),
  countdownUnitNarrow: (unit) => ({ days: "d", hours: "h", minutes: "min", seconds: "s" })[unit],
  countdownRemaining: (parts) =>
    parts.length === 1 && /^1 /.test(parts[0] ?? "")
      ? `Falta ${parts[0]}`
      : `Faltam ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} e ${parts.at(-1)}` : parts[0]}`,
  countdownDone: "Tempo esgotado",
  chat: "Conversa",
  chatPlaceholder: "Escreva uma mensagem",
  chatSend: "Enviar",
  chatStop: "Parar",
  chatAttach: "Anexar arquivo",
  chatAttachments: "Arquivos da mensagem",
  chatThinking: "Escrevendo a resposta",
  chatSending: "Enviando",
  chatSendFailed: "Não foi possível enviar a mensagem.",
  chatMessageFrom: (author, text) => `${author}: ${text}`,
  chatAnswer: "Resposta",
  chatLoadPrevious: "Carregar mensagens anteriores",
  chatEmpty: "Nenhuma mensagem ainda. Escreva a primeira.",
  chatSuggestions: "Sugestões de mensagem",
  chatTooLong: (max) => `Acima do limite de ${max} caracteres`,

  // O mapa do Zod em português só carrega com o `createKitErrorMap`: página
  // que não valida não paga pelos locales do Zod.
  zodFallback: builtInZodFallback("pt"),
};

/** Alias de `defaultMessages`: o catálogo pt-BR embutido, com nome de idioma. */
export const ptBRMessages: KitMessages = defaultMessages;
