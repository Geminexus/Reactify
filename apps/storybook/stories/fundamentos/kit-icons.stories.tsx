import type { ReactNode } from "react";

import { Alert } from "@geminexus/reactify/components/feedback/alert/alert";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Pagination } from "@geminexus/reactify/components/navigation/pagination/pagination";
import { Stepper } from "@geminexus/reactify/components/navigation/stepper/stepper";
import {
  defaultIcons,
  kitIconNames,
  type KitIconName,
  type KitIcons,
} from "@geminexus/reactify/lib/icons";
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import preview from "../../.storybook/preview";

// Onde cada papel aparece. `satisfies` cobra a tabela inteira: chave nova em
// `KitIcons` sem linha aqui não compila.
const roles = {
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
  columns: "Menu de colunas da tabela.",
  dragHandle: "Alça que arrasta o cartão do Kanban no toque.",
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
  hint: "Ajuda de uma coluna, com o texto num tooltip (DataTable).",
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
} satisfies Record<KitIconName, string>;

function IconTable() {
  return (
    <table className="w-full max-w-3xl text-ui">
      <thead>
        <tr className="border-b border-border text-left text-meta text-muted-foreground">
          <th className="py-2 pr-4 font-semibold">Chave</th>
          <th className="py-2 pr-4 font-semibold">Padrão</th>
          <th className="py-2 font-semibold">Onde aparece</th>
        </tr>
      </thead>
      <tbody>
        {kitIconNames.map((key) => (
          <tr key={key} className="border-b border-border align-top">
            <td className="py-2 pr-4 font-mono text-meta">{key}</td>
            <td className="py-2 pr-4">
              <span className="inline-flex [&_svg]:size-4">{defaultIcons[key]}</span>
            </td>
            <td className="py-2">{roles[key]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Ícones próprios, desenhados à mão: o mesmo caminho serve para um ícone de
// qualquer biblioteca. Sem tamanho e com `currentColor`: o kit dimensiona e
// a peça dá a cor.
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      {children}
    </svg>
  );
}

const customIcons: Partial<KitIcons> = {
  close: (
    <Glyph>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
    </Glyph>
  ),
  success: (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 12l3 3 5-6" />
    </Glyph>
  ),
  loading: (
    <Glyph>
      <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="square" />
    </Glyph>
  ),
  check: (
    <Glyph>
      <path d="M5 12l4 4 10-10" strokeLinecap="square" />
    </Glyph>
  ),
  separator: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
  prev: (
    <Glyph>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Glyph>
  ),
  next: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
};

const orderSteps = [
  { id: "cart", title: "Carrinho" },
  { id: "shipping", title: "Entrega" },
  { id: "payment", title: "Pagamento" },
];

function Showcase() {
  return (
    <div className="flex flex-col gap-4">
      <Alert tone="success" title="Fatura paga" closable>
        O cliente recebe o recibo por e-mail.
      </Alert>
      <div className="flex flex-wrap items-center gap-2">
        <Chip closable onClose={() => {}}>
          Status: enviado
        </Chip>
        <Chip variant="stamp" color="progress" loading>
          Gerando
        </Chip>
      </div>
      <Stepper steps={orderSteps} value="payment" label="Etapas do pedido" />
      <Pagination page={2} pageCount={4} onPageChange={() => {}} />
    </div>
  );
}

// Um provider por quadro: o aninhado herda o de fora e segue o tema da vitrine.
function Frame({ title, icons }: { title: string; icons?: Partial<KitIcons> }) {
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-4">
      <h3 className="text-title">{title}</h3>
      <KitProvider icons={icons}>
        <Showcase />
      </KitProvider>
    </section>
  );
}

const meta = preview.meta({
  title: "Fundamentos/Ícones do kit",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Os papéis de `KitIcons` e a troca pelo `icons` do `KitProvider`. O guia está no site, em Recursos, "Ícones".',
      },
    },
  },
});

export const Chaves = meta.story({
  name: "Chaves",
  render: () => <IconTable />,
});

export const TrocaPeloProvider = meta.story({
  name: "Troca pelo provider",
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-10">
      <Frame title="Padrão" />
      <Frame title="Ícones próprios" icons={customIcons} />
    </div>
  ),
  // Dois quadros iguais (ícones padrão e próprios) para comparar, cada um com
  // a sua "Paginação": a repetição é da comparação, não da peça.
  parameters: { a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } } },
});
