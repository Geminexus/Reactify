import type { ReactNode } from "react";

import { Alert } from "../components/feedback/alert/alert";
import { Button } from "../components/actions/button/button";
import { Chip } from "../components/content/chip/chip";
import { Pagination } from "../components/navigation/pagination/pagination";
import { StatusBadge } from "../components/data/status-badge/status-badge";
import { Stepper } from "../components/navigation/stepper/stepper";
import { defaultIcons, type KitIcons } from "../lib/icons";
import { KitProvider } from "../lib/kit-provider";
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
  scrollUp: "Rolar a lista do Select para cima.",
  scrollDown: "Rolar a lista do Select para baixo.",
  scrollToEnd: "Voltar ao fim da conversa.",
  separator: "Entre itens de uma sequência: Breadcrumbs, Stepper.",
  submenu: "Abrir o submenu.",
  more: "Mais ações ou itens escondidos: ActionMenu, Breadcrumbs, Pagination.",
  search: "Busca da CommandPalette.",
  copy: "Copiar (CodeBlock).",
  menu: "Abrir a navegação no celular (AppShell).",
  sidebar: "Abrir e fechar a barra lateral.",
  info: "Tom informativo: Alert, Toast.",
  success: "Tom de sucesso: Alert, Toast.",
  warning: "Tom de atenção: Alert, Toast, ação destrutiva do menu.",
  danger: "Tom de erro: Alert, Toast, erro do QueryState.",
  fieldError: "Erro de um campo ou de um arquivo.",
  file: "Arquivo sem miniatura.",
  upload: "Área de soltar arquivos.",
  retry: "Tentar de novo o envio de um arquivo.",
  secret: "Valor guardado do campo de segredo.",
  show: "Mostrar o segredo.",
  hide: "Esconder o segredo.",
  increment: "Somar um passo no campo de número.",
  decrement: "Tirar um passo no campo de número.",
  add: "Adicionar um item (seção repetível).",
  delete: "Excluir ou descartar.",
  calendar: "Abrir o calendário.",
  sortAscending: "Coluna em ordem crescente.",
  sortDescending: "Coluna em ordem decrescente.",
  sortable: "Coluna que ordena, ainda sem ordem.",
  columns: "Menu de colunas da tabela.",
  clearFilters: "Limpar os filtros.",
  trendUp: "Variação para cima (Metric).",
  trendDown: "Variação para baixo (Metric).",
  trendFlat: "Sem variação (Metric).",
  forbidden: "Sem acesso (QueryState).",
  statusNeutral: "Status neutral do StatusBadge.",
  statusRunning: "Status running (o kit gira).",
  statusWaiting: "Status waiting.",
  statusSuccess: "Status success.",
  statusDanger: "Status danger.",
  statusMuted: "Status muted.",
} satisfies Record<keyof KitIcons, string>;

function IconTable() {
  const keys = Object.keys(roles) as Array<keyof KitIcons>;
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
        {keys.map((key) => (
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
  statusSuccess: (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 12l3 3 5-6" />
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
      <Alert tone="success" title="Fatura paga" onDismiss={() => {}}>
        O cliente recebe o recibo por e-mail.
      </Alert>
      <div className="flex flex-wrap items-center gap-2">
        <Chip closable onClose={() => {}}>
          Status: enviado
        </Chip>
        <StatusBadge status="success" />
      </div>
      <Stepper steps={orderSteps} current="payment" label="Etapas do pedido" />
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
        component: `Os ícones que o kit desenha por conta própria (fechar, setas, ✓, carregando, tons) têm um papel cada um (\`KitIcons\`, em \`lib/icons\`). O \`icons\` do \`KitProvider\` troca qualquer papel; os que faltam ficam no padrão (lucide). Chave desconhecida não compila.

\`\`\`tsx
<KitProvider icons={{ close: <MyCloseIcon />, success: <MyCheckIcon /> }}>
\`\`\`

O valor é um elemento de qualquer biblioteca. O kit dimensiona o \`<svg>\` por CSS no lugar onde o desenha: passe o ícone sem tamanho, decorativo (\`aria-hidden\`) e com \`currentColor\`. Os ícones que a tela passa por prop (\`prependIcon\`, \`icon\` de uma ação) não passam por aqui. Abaixo de 1024px os dois quadros ficam um sobre o outro.`,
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
    <div className="flex flex-col gap-10 lg:flex-row">
      <Frame title="Padrão" />
      <Frame title="Ícones próprios" icons={customIcons} />
    </div>
  ),
  // Dois quadros iguais (ícones padrão e próprios) para comparar, cada um com
  // a sua "Paginação": a repetição é da comparação, não da peça.
  parameters: { a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } } },
});
