import { Breadcrumbs, Chip, Page, pageParts, type PageProps } from "@geminexus/reactify";
import { DownloadIcon, PlusIcon, ShoppingCartIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { pageTitleAsText } from "../../../app/doc/page-title-as-text";
import atendimento from "../../../examples/page/atendimento.example.tsx?raw";
import cabecalhoDaFatura from "../../../examples/page/cabecalho-da-fatura.example.tsx?raw";
import cabecalhoPreso from "../../../examples/page/cabecalho-preso.example.tsx?raw";
import clienteComAbas from "../../../examples/page/cliente-com-abas.example.tsx?raw";
import itensDoPedido from "../../../examples/page/itens-do-pedido.tsx?raw";
import largura from "../../../examples/page/largura.example.tsx?raw";
import pedido from "../../../examples/page/pedido.ts?raw";
import politicaDeFrete from "../../../examples/page/politica-de-frete.example.tsx?raw";
import registroDoPedido from "../../../examples/page/registro-do-pedido.example.tsx?raw";
import voltarEContexto from "../../../examples/page/voltar-e-contexto.example.tsx?raw";

// Os pedidos da miniatura em "Todos os componentes".
const pedidosDaMiniatura = [
  {
    codigo: "#4821",
    cliente: "Mercado Bom Preço",
    status: "Aguardando",
    cor: "warning",
    total: "R$ 1.249,90",
  },
  {
    codigo: "#4820",
    cliente: "Padaria Trigo Fino",
    status: "Em separação",
    cor: "progress",
    total: "R$ 386,00",
  },
  {
    codigo: "#4819",
    cliente: "Café Serra Azul",
    status: "Entregue",
    cor: "success",
    total: "R$ 2.180,50",
  },
] as const;

const trilha = <Breadcrumbs items={[{ label: "Vendas", href: "#vendas" }, { label: "Pedidos" }]} />;

// O Uso desenha uma página de pedidos; o código mostra só as props dos
// controles (o título em texto, de `slots.title`, fica fora dele).
function PaginaDePedidos(
  props: Pick<PageProps, "headerVariant" | "divider" | "actionsPlacement" | "breadcrumbsPlacement">,
) {
  return (
    <div className="w-full rounded-lg bg-background">
      <Page
        {...props}
        slots={{ title: pageTitleAsText() }}
        breadcrumbs={trilha}
        title="Pedidos"
        icon={<ShoppingCartIcon aria-hidden />}
        description="32 pedidos abertos, 3 aguardando aprovação."
        primaryAction={{
          id: "novo",
          label: "Novo pedido",
          icon: <PlusIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
      >
        <p className="m-0 text-body text-muted-foreground">A lista de pedidos entra aqui.</p>
      </Page>
    </div>
  );
}

export default defineComponentDoc({
  name: "Page",
  slug: "page",
  category: "casca",
  summary:
    "A estrutura de uma página do app: trilha, cabeçalho com título e ações, avisos, abas, conteúdo e a barra de salvar.",
  // Sem link na trilha e com o título em texto: a miniatura mora dentro do
  // cartão (um link) de uma página que já tem o `h1` dela.
  thumbnail: (
    <div className="w-[34rem] rounded-xl border border-border bg-background py-4">
      <Page
        breadcrumbs={<Breadcrumbs items={[{ label: "Vendas" }, { label: "Pedidos" }]} />}
        title="Pedidos"
        icon={<ShoppingCartIcon aria-hidden />}
        primaryAction={{
          id: "novo",
          label: "Novo pedido",
          icon: <PlusIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
        slots={{
          title: ({ title }) => <p className="m-0 text-heading text-foreground">{title}</p>,
        }}
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0 text-ui">
          {pedidosDaMiniatura.map((linha) => (
            <li key={linha.codigo} className="flex items-center gap-3 px-3 py-2">
              <span className="font-mono text-meta">{linha.codigo}</span>
              <span className="flex-1">{linha.cliente}</span>
              <Chip density="compact" color={linha.cor}>
                {linha.status}
              </Chip>
              <span className="tabular-nums">{linha.total}</span>
            </li>
          ))}
        </ul>
      </Page>
    </div>
  ),
  thumbnailScale: 0.33,
  usage: {
    component: PaginaDePedidos,
    children: "<ListaDePedidos />",
    // Sem `title` a página não tem cabeçalho: o código copiado leva o do preview.
    codeProps: { title: '"Pedidos"' },
    controls: [
      { prop: "headerVariant", kind: "segment", options: ["plain", "surface"] },
      { prop: "divider", kind: "segment", options: ["line", "none"] },
      { prop: "actionsPlacement", kind: "segment", options: ["title", "below"] },
      { prop: "breadcrumbsPlacement", kind: "segment", options: ["top", "bottom"] },
    ],
  },
  api: ["Page", "PageHeader"],
  anatomy: {
    parts: pageParts,
    labels: {
      header: "Cabeçalho",
      breadcrumbs: "Trilha",
      back: "Voltar",
      eyebrow: "Linha acima do título",
      icon: "Placa do ícone",
      title: "Título",
      meta: "Código e carimbo",
      description: "Descrição",
      actions: "Ações",
      alerts: "Avisos",
      tabs: "Abas",
      content: "Conteúdo",
    },
    render: (classNames) => (
      <Page
        classNames={classNames}
        slots={{ title: pageTitleAsText(classNames.title) }}
        breadcrumbs={trilha}
        back={{ href: "#pedidos", label: "Pedidos" }}
        eyebrow="Pedido"
        icon={<ShoppingCartIcon aria-hidden />}
        title="Pedido 4F2A9C"
        meta={
          <>
            <span className="font-mono text-foreground">4F2A9C</span>
            <Chip variant="stamp" density="compact" color="progress">
              Em separação
            </Chip>
          </>
        }
        description="Mercado Bom Preço · 6 itens"
        primaryAction={{ id: "aprovar", label: "Aprovar", onSelect: () => {} }}
        alerts={[{ id: "atraso", tone: "warning", title: "A coleta atrasou 2 horas." }]}
        tabs={{
          label: "Seções do pedido",
          tabs: [
            { value: "itens", label: "Itens" },
            { value: "entrega", label: "Entrega" },
          ],
        }}
        className="w-[36rem] max-w-full"
      >
        <p className="m-0 text-body">Arroz, feijão, óleo, café, açúcar e macarrão.</p>
      </Page>
    ),
  },
  members: [
    {
      name: "PageHeader",
      text: "O cabeçalho da `Page` sozinho, com as mesmas props: para uma tela que monta o próprio corpo e quer o título, o carimbo e as ações no padrão do app.",
      example: exampleRef(
        "page-cabecalho-da-fatura",
        { "cabecalho-da-fatura.tsx": cabecalhoDaFatura },
        { layout: "app", height: "content" },
      ),
    },
  ],
  guide: {
    props: [
      {
        title: "Cabeçalho do registro",
        text: "A trilha no topo; ao lado do título, o `meta` com o código e o carimbo do estado; a `primaryAction` sempre à vista e as `actions` na barra, com a destrutiva no menu e a confirmação. Despache ou cancele: o carimbo muda e as ações dizem por que ficaram desabilitadas. Abaixo de 640px (`sm`), as ações descem para baixo do título.",
        example: exampleRef(
          "page-registro-do-pedido",
          {
            "registro-do-pedido.tsx": registroDoPedido,
            "itens-do-pedido.tsx": itensDoPedido,
            "pedido.ts": pedido,
          },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Voltar e linha de contexto",
        text: "Na página de detalhe, `back` põe acima do título o link para a lista de onde a pessoa veio: um texto é o destino (o rótulo é “Voltar”, das mensagens) e o objeto dá o rótulo que diz para onde volta. É um link de verdade, pelo `linkRenderer`. `eyebrow` é a linha curta acima do título, com a categoria ou o tipo do registro. Os dois são mais leves que a trilha e cabem melhor no celular; a `breadcrumbs` segue sendo o caminho inteiro.",
        example: exampleRef(
          "page-voltar-e-contexto",
          { "voltar-e-contexto.tsx": voltarEContexto, "pedido.ts": pedido },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Avisos e abas",
        text: "`alerts` fica entre o cabeçalho e as `tabs`, que recebem a config do `Tabs` com o conteúdo de cada aba. Registre o pagamento: o aviso sai e a fatura deixa a aba Faturas.",
        example: exampleRef(
          "page-cliente-com-abas",
          { "cliente-com-abas.tsx": clienteComAbas },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Largura",
        text: "`width` limita o conteúdo e o centra: `full` (padrão) ocupa tudo, `contained` vai até 1152px e `narrow` até 768px, bom para ajustes e formulários; num quadro mais estreito que 1152px, `contained` ocupa o mesmo que `full`. As calhas laterais (16px abaixo de 768px, `md`; 32px dele para cima) ficam fora do limite.",
        example: exampleRef(
          "page-largura",
          { "largura.tsx": largura },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Cabeçalho preso",
        text: "`stickyHeader` prende o cabeçalho no topo do contêiner que rola (no app, o `main` do `AppShell`) e o fundo cobre o que passa por baixo. Para trocar o cabeçalho inteiro, `slots.header` recebe o título, as ações e o `stuck` e mantém o fixar no topo e a medida da altura. Role a lista.",
        example: exampleRef(
          "page-cabecalho-preso",
          { "cabecalho-preso.tsx": cabecalhoPreso },
          "app",
        ),
      },
      {
        title: "Barra de salvar",
        text: '`saveBar` mostra a `SaveBar` no pé enquanto `dirty` for verdadeiro: Descartar chama o `onDiscard` e o `onSave` que devolve uma `Promise` mostra salvando até ela terminar. `placement: "top"` põe a barra no topo.',
        example: exampleRef(
          "page-politica-de-frete",
          { "politica-de-frete.tsx": politicaDeFrete },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Preencher a altura",
        text: "`fill` ocupa a altura do contêiner e entrega ao conteúdo o espaço que sobra: uma conversa, um editor, um quadro. O pai precisa ter altura definida.",
        example: exampleRef("page-atendimento", { "atendimento.tsx": atendimento }, "app"),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "O título é o `h1` da página; use um título por página e comece as seções do conteúdo no `h2` (`Card` com `headingLevel={2}`).",
      "A trilha é uma `nav` com nome, e o último item, a página aberta, tem `aria-current`.",
      "O ícone ao lado do título é decorativo: passe-o com `aria-hidden`.",
      "Os avisos de `alerts` são `Alert` do kit: o tom vem com ícone e texto, não só com cor.",
      "Um contêiner que rola sem nada focável dentro precisa de `tabIndex={0}` e de um nome, para rolar pelo teclado; dentro do `AppShell`, o `main` já cuida disso.",
    ],
  },
  related: ["AppShell", "SplitLayout", "SaveBar"],
  whenToUse:
    "Use em toda página dentro do `AppShell`.\n\n- Dentro de um diálogo ou painel lateral, use o título do próprio **Dialog** ou da **Drawer**.\n- Para um formulário curto com salvar e cancelar, prefira o **FormDialog**.",
});
