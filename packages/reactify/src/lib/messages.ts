import { formatCount } from "./format";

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
  loadError: string;
  noAccessTitle: string;
  noAccessDescription: string;

  // Ações comuns.
  cancel: string;
  close: string;
  back: string;
  next: string;
  save: string;
  discard: string;
  saved: string;
  moreActions: string;
  actionsOf: (name: string) => string;
  noValue: string;
  yes: string;

  // Avisos e notificações.
  dismissAlert: string;
  closeNotification: string;

  // Alterações não salvas e formulário.
  unsavedChangesLabel: string;
  unsavedChanges: string;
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
  minLength: (min: string) => string;
  minItems: (min: string) => string;
  minValue: (min: string) => string;
  greaterThan: (min: string) => string;
  maxLength: (max: string) => string;
  maxItems: (max: string) => string;
  maxValue: (max: string) => string;
  lessThan: (max: string) => string;

  // Campos.
  selectPlaceholder: string;
  datePlaceholder: string;
  searchPlaceholder: string;
  searching: string;
  searchError: string;
  nothingFound: string;
  multiselectPlaceholder: string;
  noOptionFound: string;
  removeOption: (label: string) => string;
  clearInput: string;
  openOptions: string;
  decrease: string;
  increase: string;
  secretSet: string;
  secretReplace: string;
  secretKeep: string;

  // Dados: filtros, tabela, métrica.
  filters: string;
  appliedFilters: string;
  removeFilter: (label: string) => string;
  clearFilters: string;
  filteredEmptyTitle: string;
  filteredEmptyDescription: string;
  bulkActions: string;
  clearSelection: string;
  selectAllOnPage: string;
  selectRow: (label: string) => string;
  sortBy: string;
  noSort: string;
  sortAscending: (column: string) => string;
  sortDescending: (column: string) => string;
  selectedCount: (count: number) => string;
  pageRange: (from: number, to: number, total: number) => string;
  metricIncrease: (amount: string) => string;
  metricDecrease: (amount: string) => string;
  metricNoChange: string;

  // Conteúdo.
  chipClose: string;
  externalImage: string;
  copyCode: string;
  codeCopied: string;

  // Navegação.
  breadcrumbs: string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  pageNumber: (page: number) => string;
  pageOf: (page: number, pageCount: number) => string;
  morePages: string;
  steps: string;
  stepDone: string;
  stepCurrent: string;
  stepUpcoming: string;
  commandPaletteTitle: string;
  commandPaletteDescription: string;
  commandPalettePlaceholder: string;
  commandPaletteEmpty: string;

  // Moldura do app.
  mainNavigation: string;
  openMenu: string;
  closeMenu: string;
  menu: string;
  skipToContent: string;
}

/** As mensagens em pt-BR, o padrão do kit. */
export const defaultMessages: KitMessages = {
  loading: "Carregando",
  loadingData: "Carregando dados",
  refreshing: "Atualizando",
  retry: "Tentar de novo",
  loadError: "Não foi possível carregar.",
  noAccessTitle: "Sem acesso",
  noAccessDescription:
    "Você não tem permissão para ver isto. Peça acesso a quem administra o espaço.",

  cancel: "Cancelar",
  close: "Fechar",
  back: "Voltar",
  next: "Próximo",
  save: "Salvar",
  discard: "Descartar",
  saved: "Salvo",
  moreActions: "Mais ações",
  actionsOf: (name) => `Ações de ${name}`,
  noValue: "Sem valor",
  yes: "Sim",

  dismissAlert: "Dispensar aviso",
  closeNotification: "Fechar notificação",

  unsavedChangesLabel: "Alterações não salvas",
  unsavedChanges: "Há alterações não salvas.",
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
  minLength: (min) => `Use ao menos ${min} caracteres.`,
  minItems: (min) => `Escolha ao menos ${min} opções.`,
  minValue: (min) => `Use um valor a partir de ${min}.`,
  greaterThan: (min) => `Use um valor maior que ${min}.`,
  maxLength: (max) => `Use no máximo ${max} caracteres.`,
  maxItems: (max) => `Escolha no máximo ${max} opções.`,
  maxValue: (max) => `Use um valor até ${max}.`,
  lessThan: (max) => `Use um valor menor que ${max}.`,

  selectPlaceholder: "Escolha uma opção",
  datePlaceholder: "Escolha uma data",
  searchPlaceholder: "Digite para buscar",
  searching: "Buscando…",
  searchError: "Não foi possível buscar. Digite de novo para tentar.",
  nothingFound: "Nada encontrado.",
  multiselectPlaceholder: "Buscar e escolher",
  noOptionFound: "Nenhuma opção encontrada.",
  removeOption: (label) => `Remover ${label}`,
  clearInput: "Limpar",
  openOptions: "Abrir opções",
  decrease: "Diminuir",
  increase: "Aumentar",
  secretSet: "Definido",
  secretReplace: "Substituir",
  secretKeep: "Manter o atual",

  filters: "Filtros",
  appliedFilters: "Filtros aplicados",
  removeFilter: (label) => `Remover filtro ${label}`,
  clearFilters: "Limpar filtros",
  filteredEmptyTitle: "Nada encontrado com esses filtros",
  filteredEmptyDescription: "Ajuste ou limpe os filtros para ver a lista inteira.",
  bulkActions: "Ações em lote",
  clearSelection: "Limpar seleção",
  selectAllOnPage: "Selecionar todas desta página",
  selectRow: (label) => `Selecionar ${label}`,
  sortBy: "Ordenar por",
  noSort: "Sem ordenação",
  sortAscending: (column) => `${column}, crescente`,
  sortDescending: (column) => `${column}, decrescente`,
  selectedCount: (count) => (count === 1 ? "1 selecionada" : `${formatCount(count)} selecionadas`),
  pageRange: (from, to, total) =>
    `${formatCount(from)}–${formatCount(to)} de ${formatCount(total)}`,
  metricIncrease: (amount) => `aumento de ${amount}`,
  metricDecrease: (amount) => `queda de ${amount}`,
  metricNoChange: "sem variação",

  chipClose: "Remover",
  externalImage: "Imagem externa",
  copyCode: "Copiar código",
  codeCopied: "Código copiado",

  breadcrumbs: "Trilha de navegação",
  pagination: "Paginação",
  previousPage: "Página anterior",
  nextPage: "Próxima página",
  pageNumber: (page) => `Página ${page}`,
  pageOf: (page, pageCount) => `Página ${page} de ${pageCount}`,
  morePages: "Mais páginas",
  steps: "Etapas",
  stepDone: "concluída",
  stepCurrent: "em andamento",
  stepUpcoming: "pendente",
  commandPaletteTitle: "Paleta de comandos",
  commandPaletteDescription: "Busque uma ação e tecle Enter para executar.",
  commandPalettePlaceholder: "Buscar ação…",
  commandPaletteEmpty: "Nenhuma ação encontrada.",

  mainNavigation: "Navegação principal",
  openMenu: "Abrir menu",
  closeMenu: "Fechar menu",
  menu: "Menu",
  skipToContent: "Pular para o conteúdo",
};
