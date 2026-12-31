import type { $ZodErrorMap } from "zod/v4/core";

import type { DateRangePresetId } from "../date-presets";

/**
 * Todo texto que o kit mostra por conta própria (rótulos, avisos, nomes
 * acessíveis). O app troca qualquer um pelo `KitProvider`; texto que depende
 * de um valor é função.
 */
export interface KitMessages {
  // Estados de carregamento e erro.
  loading: string;
  loadingData: string;
  refreshing: string;
  retry: string;
  /** `TreeView`: a busca dos filhos de um nó falhou (na linha e no anúncio). */
  treeLoadFailed: string;
  loadError: string;
  /** Título do erro de uma ação que falhou (ex.: a confirmação assíncrona). */
  actionFailed: string;
  noAccessTitle: string;
  noAccessDescription: string;
  /** Título do erro sem conexão (`QueryState`, `errorKind` `offline`). */
  offlineTitle: string;
  /** Dica do erro sem conexão. */
  offlineHint: string;
  /** Dica do erro de rede com conexão (`errorKind` `network`). */
  networkErrorHint: string;
  /** Dica do erro do servidor (`errorKind` `server`). */
  serverErrorHint: string;
  /** Título do erro de sessão expirada (`errorKind` `unauthorized`). */
  sessionExpiredTitle: string;
  /** Dica do erro de sessão expirada. */
  sessionExpiredHint: string;
  /** Título do erro de item não encontrado (`errorKind` `notFound`). */
  notFoundTitle: string;
  /** Dica do erro de item não encontrado. */
  notFoundHint: string;
  /** `ErrorPage`: o título da página que não existe (404). */
  pageNotFoundTitle: string;
  /** `ErrorPage`: a descrição da página que não existe (404). */
  pageNotFoundDescription: string;
  /** `ErrorPage`: o título da falha sem tipo próprio (servidor, rede, desconhecida). */
  pageErrorTitle: string;
  /** `ErrorPage`: o título da manutenção. */
  maintenanceTitle: string;
  /** `ErrorPage`: a descrição da manutenção. */
  maintenanceDescription: string;
  /** `ErrorPage`: a ação que leva ao início (`homeHref`). */
  backToHome: string;
  /** Título do vazio quando o `QueryState` não recebe `empty`. */
  emptyTitle: string;
  /** Rolagem infinita da `List`: o anúncio e o esqueleto enquanto carrega a próxima parte. */
  loadingMore: string;
  /** Rolagem infinita da `List`: a próxima parte falhou (o botão reusa `retry`). */
  loadMoreFailed: string;
  /** Rolagem infinita da `List`: o fim, sem mais itens (`endLabel`). */
  listEnd: string;
  /** Nome acessível da faixa do `ScrollIndex`. */
  scrollIndex: string;
  /** O botão que abre o `ExpandableText`. */
  readMore: string;
  /** O botão que recolhe o `ExpandableText`. */
  readLess: string;

  // Ações comuns.
  cancel: string;
  close: string;
  back: string;
  next: string;
  skip: string;
  submit: string;
  save: string;
  discard: string;
  saved: string;
  moreActions: string;
  actionsOf: (name: string) => string;
  /** O nome acessível da seta do `SplitButton`: "Mais opções de Salvar". */
  moreOptionsOf: (label: string) => string;
  /** O nome acessível do gatilho do `UserMenu`: "Conta de Renata Souza". */
  accountOf: (name: string) => string;
  noValue: string;
  yes: string;

  // Avisos e notificações.
  dismissAlert: string;
  closeNotification: string;
  /** Nome acessível da região que reúne os toasts. */
  notifications: string;
  /** Título do toast de erro quando a própria mensagem de erro do `toast.promise` falha. */
  toastFallbackError: string;

  // Diálogo.
  /** Nome da alça do sheet no celular: o botão alterna a tela inteira (com `aria-expanded`). */
  dialogFullscreen: string;

  // Alterações não salvas e formulário.
  unsavedChangesLabel: string;
  unsavedChanges: string;
  /** O texto da `SaveBar` sem alteração pendente (depois de salvar, ou no repouso do `persistent`). */
  changesSaved: string;
  discardChangesTitle: string;
  discardChangesDescription: string;
  keepEditing: string;
  formSaveErrorTitle: string;
  formSubmitError: string;
  formLoadErrorTitle: string;
  formLoadErrorDescription: string;

  // Validação do formulário.
  required: string;
  chooseAtLeastOne: string;
  mustCheck: string;
  chooseOneOption: string;
  /** Nas mensagens com contagem, o primeiro argumento é o número formatado e o segundo a contagem crua (para o `formatPlural`). */
  minLength: (min: string, count: number) => string;
  minItems: (min: string, count: number) => string;
  minValue: (min: string) => string;
  greaterThan: (min: string) => string;
  maxLength: (max: string, count: number) => string;
  maxItems: (max: string, count: number) => string;
  maxValue: (max: string) => string;
  lessThan: (max: string) => string;

  // Campos.
  selectPlaceholder: string;
  /**
   * Gatilho do select `multiple` com mais escolhas do que cabem: os primeiros
   * rótulos (já juntos) e quantos faltam, já formatado ("Caneca, Luminária +2").
   */
  selectedMore: (labels: string, more: string) => string;
  /** As letras de cada parte no padrão de digitação ("dd/mm/aaaa"). */
  datePartLetters: (part: "day" | "month" | "year") => string;
  /** Intervalo de datas, no campo e no padrão ("dd/mm/aaaa – dd/mm/aaaa"). */
  dateRange: (from: string, to: string) => string;
  dateInvalid: (pattern: string) => string;
  /** Erro do schema para o `Date` inválido (texto de data que não serve). */
  invalidDate: string;
  invalidCpf: string;
  invalidCnpj: string;
  invalidPhone: string;
  invalidCep: string;
  invalidEmail: string;
  dateMin: (min: string) => string;
  dateMax: (max: string) => string;
  dateUnavailable: string;
  openCalendar: string;
  /** O texto do campo de semana com o valor ("Semana 53 de 2026"). */
  weekOfYear: (week: number, year: number) => string;
  /** Nome do grupo de atalhos de período do campo de data com `range`. */
  dateRangePresets: string;
  /** O rótulo de cada atalho de período do kit ("Hoje", "Últimos 7 dias"). */
  dateRangePresetLabel: (preset: DateRangePresetId) => string;
  /** O erro do texto que não é data e hora, com o padrão ("dd/mm/aaaa hh:mm"). */
  dateTimeInvalid: (pattern: string) => string;
  dateTimeMin: (min: string) => string;
  dateTimeMax: (max: string) => string;
  /** Nome do botão que abre o calendário e os horários do campo de data e hora. */
  openDateTimePicker: string;
  /** As letras de cada parte no padrão de digitação da hora ("hh:mm"). */
  timePartLetters: (part: "hour" | "minute" | "second") => string;
  timeInvalid: (pattern: string) => string;
  timeMin: (min: string) => string;
  timeMax: (max: string) => string;
  /** Nome do botão que abre a lista de horários do campo de hora. */
  openTimeOptions: string;
  /** O erro do texto que não é uma cor, no campo de cor. */
  colorInvalid: string;
  /** O erro do texto fora da paleta, no campo de cor com `swatchesOnly`. */
  colorNotInSwatches: string;
  /** O nome do botão (a amostra) que abre o seletor de cor. */
  openColorPicker: string;
  /** O nome da área de saturação e brilho do seletor de cor. */
  colorArea: string;
  /** O valor da área lido pelo leitor de tela, com as duas porcentagens. */
  colorAreaValue: (saturation: number, brightness: number) => string;
  /** O nome do trilho de matiz. */
  colorHue: string;
  /** O nome do trilho de transparência. */
  colorAlpha: string;
  /** O nome da paleta de cores sugeridas. */
  colorSwatches: string;
  /** O nome do botão do conta-gotas. */
  colorEyeDropper: string;
  /** O nome do `Lightbox` sem `label`. */
  lightbox: string;
  /** O nome do botão que aproxima a imagem do `Lightbox`. */
  lightboxZoomIn: string;
  /** O nome do botão que afasta a imagem do `Lightbox`. */
  lightboxZoomOut: string;
  /** O nome do botão que volta a imagem do `Lightbox` ao ajuste à tela. */
  lightboxZoomReset: string;
  /** O anúncio do nível de zoom do `Lightbox`; recebe a porcentagem já formatada ("200"). */
  lightboxZoomLevel: (percent: string) => string;
  /** O anúncio da imagem do `Lightbox` de volta ao ajuste à tela. */
  lightboxZoomFit: string;
  /** O nome da faixa de miniaturas do `Lightbox`. */
  lightboxThumbnails: string;
  /** O nome de cada miniatura do `Lightbox`; recebe a posição, o total e o `alt` da imagem. */
  lightboxThumbnail: (index: number, count: number, alt: string) => string;
  /** O nome da alça da `ImageCompare` sem `label`. */
  imageCompare: string;
  /** O rótulo do lado de antes da `ImageCompare`. */
  imageCompareBefore: string;
  /** O rótulo do lado de depois da `ImageCompare`. */
  imageCompareAfter: string;
  /** A posição da divisa da `ImageCompare` em palavras: quanto de cada lado está à vista (0 a 100). */
  imageCompareValue: (before: number) => string;
  /** O nome do `Tour` quando o título do passo não é texto. */
  tour: string;
  /** O contador do `Tour`, à vista e no anúncio de cada passo: "2 de 5". */
  tourCounter: (current: number, total: number) => string;
  /** O botão que conclui o `Tour` no último passo. */
  tourFinish: string;
  /** O nome da alça que redimensiona a lateral do `SplitLayout`. */
  splitLayoutResize: string;
  /** O nome do botão que recolhe a lateral do `SplitLayout`. */
  splitLayoutCollapse: string;
  /** O nome do botão que mostra a lateral recolhida do `SplitLayout`. */
  splitLayoutExpand: string;
  /** `List reorderable`: o nome da alça que reordena o item; recebe o texto do item (vazio sem ele). */
  listReorderHandle: (item: string) => string;
  /** `List reorderable`: o item foi pego pela alça. Recebe o nome dele, a posição e o total. */
  listReorderGrabbed: (item: string, position: number, total: number) => string;
  /** `List reorderable`: o item pego mudou de posição. */
  listReorderMoved: (item: string, position: number, total: number) => string;
  /** `List reorderable`: o item foi solto na posição nova. */
  listReorderDropped: (item: string, position: number, total: number) => string;
  /** `List reorderable`: o movimento foi cancelado e o item voltou ao lugar. */
  listReorderCanceled: (item: string) => string;
  /** `TransferList`: o título padrão da lista do que dá para escolher. */
  transferAvailable: string;
  /** `TransferList`: o título padrão da lista do que foi escolhido. */
  transferChosen: string;
  /** `TransferList`: o nome da caixa que marca todos de uma lista; recebe o título dela. */
  transferSelectAll: (title: string) => string;
  /** `TransferList`: a contagem do cabeçalho ("3 de 12" com marcados; "12 itens" sem). */
  transferCount: (checked: number, total: number) => string;
  /** `TransferList`: o nome do botão que move os marcados; recebe o título da lista de destino. */
  transferMoveTo: (title: string) => string;
  /** `TransferList`: o anúncio depois de mover ("2 itens movidos para Escolhidos"). */
  transferMoved: (count: number, title: string) => string;
  /** `TransferList`: o motivo do botão de mover bloqueado sem nada marcado; recebe o título da lista de origem. */
  transferNothingChecked: (title: string) => string;
  /** `TransferList`: o motivo do mover bloqueado pelo `max`. */
  transferMaxReached: (max: number) => string;
  /** `TransferList`: o nome do campo de busca de uma lista; recebe o título dela. */
  transferSearch: (title: string) => string;
  /** `TransferList`: quantos marcados a busca esconde. */
  transferHiddenChecked: (count: number) => string;
  /** `TransferList`: o texto da lista de disponíveis vazia. */
  transferEmptyAvailable: string;
  /** `TransferList`: o texto da lista de escolhidos vazia. */
  transferEmptyChosen: string;
  /** `Kanban`: a dica de teclado lida junto de cada cartão que pode ser movido. */
  kanbanInstructions: string;
  /** `Kanban`: o cartão foi pego pelo teclado. Recebe o nome dele, o da coluna, a posição e o total da coluna. */
  kanbanGrabbed: (card: string, column: string, position: number, total: number) => string;
  /** `Kanban`: o cartão pego mudou de lugar. */
  kanbanMoved: (card: string, column: string, position: number, total: number) => string;
  /** `Kanban`: o cartão foi solto no lugar novo. */
  kanbanDropped: (card: string, column: string, position: number, total: number) => string;
  /** `Kanban`: o movimento foi cancelado e o cartão voltou ao lugar. */
  kanbanCanceled: (card: string) => string;
  /** `Kanban`: o texto da coluna sem cartões. */
  kanbanColumnEmpty: string;
  /** `Kanban`: o nome acessível da contagem da coluna; `limit` vem quando a coluna tem limite. */
  kanbanColumnCount: (count: number, limit: number | undefined) => string;
  /** O nome do botão que amplia a `Image` com `zoom`; recebe o `alt` (vazio na decorativa). */
  zoomImage: (alt: string) => string;
  /** Texto do campo de etiquetas vazio. */
  tagsPlaceholder: string;
  /** Nome da lista de sugestões do campo de menções, para o leitor de tela. */
  mentionsSuggestions: string;
  /** Anúncio ao leitor de tela quando uma etiqueta entra ou sai. */
  tagAdded: (tag: string) => string;
  tagRemoved: (tag: string) => string;
  tagDuplicate: (tag: string) => string;
  /** Etiqueta recusada pelo `validate` do campo sem mensagem própria. */
  tagInvalid: (tag: string) => string;
  /** Etiqueta fora das sugestões, com `allowCustom: false`. */
  tagNotAllowed: (tag: string) => string;
  /** Limite de etiquetas atingido: o número formatado e a contagem crua. */
  tagsMax: (max: string, count: number) => string;
  calendarMonths: (year: string) => string;
  calendarYears: (from: string, to: string) => string;
  calendarPreviousYear: string;
  calendarNextYear: string;
  calendarPreviousYears: string;
  calendarNextYears: string;
  searchPlaceholder: string;
  searching: string;
  searchError: string;
  /** Painel do `SearchField` sem sugestões, com texto digitado: diz o que o Enter faz. */
  searchNoSuggestions: (text: string) => string;
  /** Anúncio do `SearchField`: quantas sugestões há. `count` é o número formatado; `rawCount`, a contagem crua (para o `formatPlural`). */
  suggestionCount: (count: string, rawCount: number) => string;
  nothingFound: string;
  createOption: (text: string) => string;
  removeOption: (label: string) => string;
  /** Botão "+N" do autocomplete com `maxChips`: abre a lista com as escolhas que não cabem. */
  moreChosen: (count: string) => string;
  /**
   * Lista do autocomplete com `minQueryLength`, enquanto o texto é curto demais
   * para buscar. `min` é o número formatado; `count`, a contagem crua (para o `formatPlural`).
   */
  searchTooShort: (min: string, count: number) => string;
  clearInput: string;
  /** Marca do campo não obrigatório (`requiredMark: "optional"`), depois do rótulo. */
  optionalMark: string;
  /** Rótulo padrão da caixa mestre do `CheckboxField` em grupo (`selectAll: true`). */
  selectAllOptions: string;
  /**
   * A contagem da caixa mestre para o leitor de tela ("3 de 5 marcadas"):
   * `checked` e `total` já formatados; `count` (as marcadas) escolhe a forma
   * pelo `formatPlural`.
   */
  optionsChecked: (checked: string, total: string, count: number) => string;
  characterCount: (count: number, max?: number) => string;
  /** Aviso (região viva) de que o texto passou do limite do contador. */
  counterOver: (max: number) => string;
  openOptions: string;
  decrease: string;
  increase: string;
  otpDigit: (position: number, length: number) => string;
  rangeMin: string;
  rangeMax: string;
  /**
   * Nome fixo do botão do segredo `revealable`; o `aria-pressed` diz se o
   * texto está à vista.
   */
  secretReveal: string;
  /** Texto da área de soltar do campo de arquivo; `multiple` aceita vários. */
  fileDropPrompt: (multiple: boolean) => string;
  /** A área de soltar enquanto um arquivo é arrastado sobre ela. */
  fileDropActive: string;
  fileList: string;
  /** Botão do campo de arquivo no `layout="input"`; `multiple` aceita vários. */
  fileChoose: (multiple: boolean) => string;
  /** Texto da moldura do `layout="input"` sem arquivo escolhido. */
  fileNone: string;
  removeFile: (name: string) => string;
  /** Arquivo acima de `maxSize`; recebe o limite formatado ("5 MB"). */
  fileTooLarge: (max: string) => string;
  /** Tipo fora do `accept`; recebe o `accept` do campo. */
  fileTypeNotAccepted: (accept: string) => string;
  /** Arquivo além de `maxFiles`. */
  fileTooMany: (max: number) => string;
  /** Nome acessível da barra de progresso do envio de um arquivo. */
  fileUploading: (name: string) => string;
  fileUploadFailed: string;
  /** Erro do campo no envio do formulário com upload ainda em andamento. */
  fileUploadPending: string;
  /** Erro do campo no envio do formulário com upload que falhou. */
  fileUploadNotSent: string;
  /** Nome acessível do selo "+N" de um campo com vários erros; recebe quantos faltam ver. */
  moreErrors: (count: number) => string;
  /** Título do popover com os demais erros do campo. */
  moreErrorsTitle: string;
  /** Botão de adicionar item da seção repetível (sem `addLabel`). */
  addItem: string;
  /** Nome acessível do remover de um item; recebe o título do item ("Contato 1"). */
  removeItem: (title: string) => string;
  /** Nome acessível de subir o item na lista; recebe o título do item. */
  moveItemUp: (title: string) => string;
  /** Nome acessível de descer o item na lista; recebe o título do item. */
  moveItemDown: (title: string) => string;
  /** Título padrão de um item da seção repetível; recebe a posição (de 1). */
  repeatItemTitle: (position: number) => string;

  // Dados: filtros, tabela, métrica.
  filters: string;
  appliedFilters: string;
  removeFilter: (label: string) => string;
  clearFilters: string;
  /** Rótulo do campo de busca da `DataTable` (e da pílula dela). */
  search: string;
  /** Rótulo e dica do campo de busca do `Faq` (`searchable`). */
  faqSearch: string;
  /**
   * Sufixo só para leitor de tela depois do contador do botão "Filtros"
   * (nome "Filtros 1 ativo"); só é usado com `count` maior que zero.
   */
  filtersActive: (count: number) => string;
  /** Esvazia os campos do painel de filtros, sem aplicar. */
  filtersClear: string;
  /** Aplica o que foi escolhido no painel de filtros. */
  filtersApply: string;
  filteredEmptyTitle: string;
  filteredEmptyDescription: string;
  bulkActions: string;
  clearSelection: string;
  selectAllOnPage: string;
  /** "Selecionar os N" da `DataTable` (`strategy: "filtered"`); `count` já formatado. */
  selectAllFiltered: (count: string) => string;
  selectRow: (label: string) => string;
  sortBy: string;
  /** A ordem atual no nome do botão de ordenar, no cartão ("Cliente, crescente"). */
  sortedAscending: string;
  sortedDescending: string;
  selectedCount: (count: number) => string;
  pageRange: (from: number, to: number, total: number) => string;
  rowsPerPage: string;
  /** Resumo do topo da tabela: o total de itens e, se houver, quantos filtros. */
  tableSummary: (total: number, filters: number) => string;
  /** Botão do menu de mostrar e esconder colunas. */
  columns: string;
  /** Motivo da coluna do nome travada no menu "Colunas" (a linha abre por ela). */
  columnLockedName: string;
  /** Nome do botão "?" da ajuda de uma coluna da DataTable (`hint`). */
  columnHint: (column: string) => string;
  /** Rótulo da linha de total (`footer` das colunas) e título do cartão dela no celular. */
  totals: string;
  /** Nome acessível do botão que expande a linha; recebe o nome da linha. */
  rowDetails: (label: string) => string;
  /** Rótulo curto do mesmo botão (no cartão) e da coluna dele. */
  rowDetailsShort: string;
  /** Descrição da linha clicável para leitor de tela: como abrir pelo teclado. */
  rowClickHint: string;
  /** Soma à descrição da linha quando a tabela tem seleção: o Espaço marca ou desmarca. */
  rowSelectHint: string;
  /** Soma à descrição da linha focável: as setas mudam de linha. */
  rowNavigateHint: string;
  /** Pista da linha com ações: a seta para a direita leva ao menu dela. */
  rowActionsHint: string;
  /** Nome da coluna da seleção única (só para leitor de tela). */
  selectionColumn: string;
  metricIncrease: (amount: string) => string;
  metricDecrease: (amount: string) => string;
  metricNoChange: string;
  /** Nome da região de carregando de uma métrica: diz qual métrica carrega. */
  metricLoading: (label: string) => string;

  // Conteúdo.
  chipClose: string;
  /** Nome do fechar quando o chip tem texto: distingue um chip do outro ("Remover Pedidos atrasados"). */
  chipCloseNamed: (label: string) => string;
  /**
   * Nome do "+N" do `AvatarGroup`: quantas pessoas não aparecem. `count` é o
   * número formatado; `rawCount`, a contagem crua (para o `formatPlural`).
   */
  avatarMore: (count: string, rawCount: number) => string;
  /**
   * Descrição do item com motivo num grupo (`ButtonToggle`, `ChipGroup`): diz
   * que o item está indisponível e por quê.
   */
  unavailableReason: (reason: string) => string;
  externalImage: string;
  copyCode: string;
  codeCopied: string;
  /** Anúncio do `useCopy` ao copiar. */
  copied: string;
  /** Nome do `CopyButton` só ícone. */
  copy: string;
  /** Nomes do `ThemeToggle`: a ação que o clique faz. */
  /** Nome do `ThemeToggle` antes de o navegador assumir (ainda sem saber o tema). */
  themeToggle: string;
  themeToLight: string;
  themeToDark: string;
  themeToSystem: string;
  /** Nome do grupo do `Rating` sem `label`. */
  rating: string;
  /** A nota lida no `Rating` só de leitura: "4,5 de 5". */
  ratingValue: (value: string, max: number) => string;
  /** O nome de cada estrela do `Rating`: "4 estrelas". */
  ratingOption: (count: number) => string;
  /** O papel do `Carousel` lido pelo leitor de tela (`aria-roledescription`). */
  carouselRole: string;
  /** O papel de cada slide do `Carousel` (`aria-roledescription`). */
  carouselSlideRole: string;
  /** A posição de um slide do `Carousel`, o nome dele: "2 de 5". */
  carouselSlide: (index: number, count: number) => string;
  /**
   * Os slides à vista no `Carousel`: o nome de cada ponto, o texto do contador
   * para o leitor de tela e o anúncio da troca. "Slide 2 de 5" ou "Slides 4 a 6 de 12".
   */
  carouselPosition: (first: number, last: number, count: number) => string;
  /** O contador à vista do `Carousel`: "2 / 5". */
  carouselCounter: (page: number, count: number) => string;
  /** Nome da seta do `Carousel` que volta. */
  carouselPrevious: string;
  /** Nome da seta do `Carousel` que avança. */
  carouselNext: string;
  /** Nome da caixa de slides do `Carousel` quando ela vira parada de Tab (sem nada focável nos slides). */
  carouselSlides: string;
  /** Nome do grupo de pontos do `Carousel`. */
  carouselPages: string;
  /** Nome do botão que pausa a troca automática do `Carousel`. */
  carouselPause: string;
  /** Nome do botão que retoma a troca automática do `Carousel`. */
  carouselPlay: string;
  /** O texto do gráfico sem dados (`BarChart`, `LineChart`, `DonutChart`). */
  chartEmpty: string;
  /** O cabeçalho da coluna de categorias na tabela de dados do gráfico. */
  chartCategory: string;
  /** O cabeçalho da coluna de valores, no gráfico de uma série só sem nome. */
  chartValue: string;
  /** O rótulo do total no centro da rosca e na tabela dela. */
  chartTotal: string;
  /** O cabeçalho da coluna de participação (a fatia em porcentagem) na tabela da rosca. */
  chartShare: string;
  /** A instrução de teclado lida junto com o nome do gráfico. */
  chartKeyboardHint: string;
  /** O preço zero do `PricingCard`. */
  pricingFree: string;
  /** O selo do plano em destaque do `PricingCard`. */
  pricingFeatured: string;
  /** Prefixo lido do item que o plano não inclui (`PricingCard`). */
  pricingNotIncluded: string;
  /** Prefixo lido do preço riscado do `PricingCard` ("De R$ 99"). */
  pricingPreviousPrice: string;
  /** Texto lido da célula do `PricingComparison` em que o plano tem o recurso. */
  pricingComparisonIncluded: string;
  /** Texto lido da célula do `PricingComparison` em que o plano não tem o recurso. */
  pricingComparisonNotIncluded: string;
  /** Nome do seletor de plano do `PricingComparison` nas telas estreitas. */
  pricingComparisonPlan: string;
  /** Cabeçalho (só lido) da coluna dos recursos do `PricingComparison`. */
  pricingComparisonFeature: string;
  /** Anúncio do `useCopy` quando a área de transferência recusa. */
  copyFailed: string;
  /** Nome do bloco de código rolável, com a linguagem quando o bloco a declara. */
  codeBlock: (language: string | undefined) => string;
  /** Botões de rolar do `MessageScroller` (primitivo) até o começo e o fim. */
  scrollToStart: string;
  scrollToEnd: string;

  // Navegação.
  breadcrumbs: string;
  /** Nome do botão `…` da trilha recolhida: quantos níveis ele abre. */
  breadcrumbsHidden: (count: number) => string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  /** Texto curto ao lado da seta do `PaginationPrevious` (primitivo). */
  previousPageShort: string;
  /** Texto curto ao lado da seta do `PaginationNext` (primitivo). */
  nextPageShort: string;
  pageNumber: (page: number) => string;
  pageOf: (page: number, pageCount: number) => string;
  /** Versão curta de `pageOf` ("5 de 12"), para a Pagination com bordas. */
  pageOfShort: (page: number, pageCount: number) => string;
  firstPage: string;
  lastPage: string;
  morePages: string;
  steps: string;
  stepDone: string;
  stepCurrent: string;
  stepUpcoming: string;
  stepError: string;
  stepDisabled: string;
  /** Marca sob o título da etapa que pode ser pulada. */
  stepOptional: string;
  /** Linha de ações do Stepper em modo assistente. */
  stepperBack: string;
  stepperNext: string;
  stepperFinish: string;
  /** Botões de rolar a lista de abas quando ela não cabe. */
  tabsScrollPrevious: string;
  tabsScrollNext: string;
  /** Nome acessível da aba com contagem; recebe o rótulo e a contagem formatada. */
  tabWithCount: (label: string, count: string) => string;
  commandPaletteTitle: string;
  commandPaletteDescription: string;
  commandPalettePlaceholder: string;
  commandPaletteEmpty: string;
  commandPaletteRecent: string;
  /** Nome da lista de ações da paleta, lido pelo leitor de tela. */
  commandPaletteSuggestions: string;

  // Moldura do app.
  mainNavigation: string;
  /** Nome da navegação do `Footer` (as colunas de links). */
  footerNavigation: string;
  /** Aviso ao leitor de tela no link que sai do site, depois do texto e de uma vírgula. */
  opensInNewTab: string;
  /** O nome do `QrCode` para o leitor de tela, quando o app não dá um `label`. */
  qrCode: string;
  /** O aviso do `QrCode` sem valor. */
  qrCodeEmpty: string;
  /** O aviso do `QrCode` com valor que não cabe num código. */
  qrCodeTooLong: string;
  openMenu: string;
  /** O nome da `Menubar` para o leitor de tela, quando o app não dá um `label`. */
  menubar: string;
  /** O rótulo do botão da `Menubar` recolhida. */
  menubarMenu: string;
  /** Alça e botão que recolhem o `Sidebar` (primitivo). */
  toggleSidebar: string;
  /** Título (para leitor de tela) da gaveta do `Sidebar` (primitivo) no celular. */
  sidebarTitle: string;
  /** Descrição (para leitor de tela) da gaveta do `Sidebar` (primitivo) no celular. */
  sidebarDescription: string;
  skipToContent: string;
  /** Nome padrão do conteúdo do `SplitLayout` quando ele fica preso e rola (região focável). */
  splitLayoutMain: string;
  /** Item da barra inferior que abre o menu com o resto da navegação. */
  navMore: string;
  /**
   * Nome acessível do item da navegação recolhida (só ícone) com contagem de
   * pendências; recebe o rótulo e a contagem (maior que zero).
   */
  navItemWithCount: (label: string, count: number) => string;
  /**
   * Sufixo acessível da contagem de pendências, lido depois do rótulo visível
   * do item (`NavItemLabel`); recebe a contagem (maior que zero).
   */
  navItemCount: (count: number) => string;
  /**
   * Sufixo acessível do total informativo do item (`count`), lido depois do
   * rótulo: "Artistas, 12". Recebe o total (maior que zero).
   */
  navItemTotal: (count: number) => string;
  /** Nome do botão do rail que fixa o menu aberto, enquanto o menu está solto. */
  pinNavigation: string;
  /** Nome do botão do rail que solta o menu, enquanto ele está fixado aberto. */
  unpinNavigation: string;

  /** Nome da moldura de uma tabela do `Markdown` larga demais, que rola na horizontal. */
  scrollableTable: string;

  // Região que rola (`useScrollRegion`) e fileira deslizante (`ScrollRow`).
  /** Nome padrão de uma região que rola quando ela vira parada de Tab (sem `label` nem `labelledBy`). */
  scrollableRegion: string;
  /** Nome da seta do `ScrollRow` que rola para os itens anteriores. */
  scrollRowPrevious: string;
  /** Nome da seta do `ScrollRow` que rola para os próximos itens. */
  scrollRowNext: string;

  // Questionário (primitivo `Questionnaire`).
  /** Nome acessível da barra de progresso do questionário. */
  questionnaireProgressLabel: string;
  /** Texto do progresso: a pergunta atual e o total ("Pergunta 1 de 2"). */
  questionnaireProgress: (current: number, total: number) => string;
  /** Erro da pergunta obrigatória sem resposta. */
  questionnaireAnswerRequired: string;
  /** Erro da pergunta opcional sem resposta, que pode ser pulada. */
  questionnaireAnswerOrSkip: string;

  // Contagem regressiva (`Countdown`).
  /**
   * O nome de uma unidade para a contagem dada, sem o número: "dia" ou
   * "dias", "hora" ou "horas".
   */
  countdownUnit: (unit: "days" | "hours" | "minutes" | "seconds", count: number) => string;
  /** O nome abreviado de uma unidade para a contagem dada: "dias", "horas", "min", "seg". */
  countdownUnitShort: (unit: "days" | "hours" | "minutes" | "seconds", count: number) => string;
  /** O nome mínimo de uma unidade: "d", "h", "min", "s". */
  countdownUnitNarrow: (unit: "days" | "hours" | "minutes" | "seconds") => string;
  /**
   * O que o leitor de tela lê: o tempo que falta, com as partes já escritas
   * ("2 dias", "3 horas") na ordem.
   */
  countdownRemaining: (parts: readonly string[]) => string;
  /** O que o leitor de tela lê, e ouve, quando a contagem chega a zero. */
  countdownDone: string;
  /** O nome padrão da conversa (Chat). */
  chat: string;
  /** O texto de exemplo e o nome do campo da conversa. */
  chatPlaceholder: string;
  chatSend: string;
  chatStop: string;
  chatAttach: string;
  /** O nome da lista dos arquivos escolhidos para a mensagem. */
  chatAttachments: string;
  /** Anunciado quando a resposta começa a ser escrita. */
  chatThinking: string;
  chatSending: string;
  chatSendFailed: string;
  /** O anúncio de uma mensagem que chegou: quem escreveu e o texto. */
  chatMessageFrom: (author: string, text: string) => string;
  /** Quem escreveu, quando a mensagem do outro lado não traz autor. */
  chatAnswer: string;
  chatLoadPrevious: string;
  chatEmpty: string;
  /** O nome do grupo de perguntas prontas do vazio. */
  chatSuggestions: string;
  /** Acima do limite de caracteres: `max` já formatado e o número, para o plural. */
  chatTooLong: (max: string, count: number) => string;

  // Validação: o que o mapa de erros do kit não trata.
  /**
   * Mapa de erros do Zod do idioma das mensagens: o `createKitErrorMap` cai nele
   * nas issues que não traduz. Nos catálogos embutidos, delega ao
   * `z.locales.pt()` ou ao `z.locales.en()`, carregados junto com o
   * `createKitErrorMap` (sem ele, devolve `undefined` e vale o padrão do Zod).
   */
  zodFallback: $ZodErrorMap;
}

/**
 * Mensagens por locale: a chave é o locale ("es-ES") ou só a língua ("es"),
 * e o valor troca as mensagens daquele idioma (as que faltam vêm do catálogo
 * embutido do locale, ou do pt-BR). Vai na prop `messages` do `KitProvider`.
 */
export type KitMessagesByLocale = Readonly<Record<string, Partial<KitMessages>>>;
