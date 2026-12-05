import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { MapPinIcon, PackageIcon, ReceiptIcon, TagIcon, TruckIcon, UsersIcon } from "lucide-react";

import { DataTable } from "@geminexus/reactify/components/data/data-table/data-table";
import { OrdersTable, orders, type OrderRow } from "./orders-table.fixture";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { BottomNav } from "@geminexus/reactify/components/shell/bottom-nav/bottom-nav";
import { Drawer } from "@geminexus/reactify/components/shell/drawer/drawer";
import type { NavConfig } from "@geminexus/reactify/components/shell/nav/nav";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import type { DataTableFilterField } from "@geminexus/reactify/components/data/data-table/data-table";
import type { ColumnConfig } from "@geminexus/reactify/components/data/data-table/columns";
import preview from "../../.storybook/preview";

// Os recursos da DataTable sobre os pedidos de exemplo: filtros em cartão,
// cabeçalho fixo, colunas, linha expansível, clique na linha e larguras.

const orderFilters: DataTableFilterField<OrderRow>[] = [
  { type: "text", name: "customer", label: "Cliente", placeholder: "Nome do cliente" },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: [
      { value: "paid", label: "Pago" },
      { value: "pending", label: "Pendente" },
      { value: "shipped", label: "Enviado" },
      { value: "cancelled", label: "Cancelado" },
    ],
  },
];

const addresses = [
  "Rua das Acácias, 120 — Belo Horizonte, MG",
  "Avenida Atlântica, 2.040, apto. 801 — Rio de Janeiro, RJ",
  "Travessa do Comércio, 9 — Recife, PE",
];
const notes = [
  "",
  "Entregar na portaria em horário comercial. O cliente pediu embalagem para presente e nota fiscal com o CNPJ da empresa, não com o CPF do comprador.",
  "Cliente prefere contato por e-mail.",
];

/** O conteúdo expandido: itens com miniatura, endereço e observação (às vezes longa, às vezes vazia). */
function OrderDetails({ row }: { row: OrderRow }) {
  const index = Number(row.id.split("_")[1]);
  const note = notes[index % notes.length];
  return (
    <div className="grid gap-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="flex flex-col gap-2">
        <h4 className="text-meta font-semibold text-muted-foreground">Itens</h4>
        <ul className="flex flex-col gap-2">
          {Array.from({ length: Math.min(row.quantity, 3) }, (_, item) => (
            <li key={item} className="flex items-center gap-3">
              {/* Miniatura do produto: um quadro tingido no lugar da foto. */}
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <PackageIcon aria-hidden className="size-5" />
              </span>
              <span className="min-w-0 text-ui">
                {row.product} <span className="text-muted-foreground">· unidade {item + 1}</span>
              </span>
            </li>
          ))}
          {row.quantity > 3 && (
            <li className="text-meta text-muted-foreground">e mais {row.quantity - 3} itens</li>
          )}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h4 className="text-meta font-semibold text-muted-foreground">Entrega</h4>
        <p className="flex items-start gap-2 text-ui">
          <MapPinIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          {addresses[index % addresses.length]}
        </p>
        <div>
          <Chip prependIcon={<TruckIcon />} density="compact">
            {row.status === "shipped" ? "Em trânsito" : "Aguardando coleta"}
          </Chip>
        </div>
        <p className="text-ui text-pretty text-muted-foreground">
          {note || "Sem observação do cliente."}
        </p>
      </section>
    </div>
  );
}

const meta = preview.meta({
  title: "Dados/DataTable/Recursos",
  component: DataTable,
  parameters: {
    // A tabela ocupa a largura toda; cada story põe a própria moldura (`p-2`).
    layout: "fullscreen",
    docs: {
      subtitle: "Recursos opcionais da DataTable, cada um ligado por uma prop.",
      description: {
        component:
          "Abaixo de 672px de contêiner (`@2xl`) cada linha vira cartão: o cabeçalho some (o fixo também), o botão Detalhes desce para o pé do cartão e o conteúdo expandido continua o cartão; o cartão inteiro é clicável quando há `onItemClick`.",
      },
    },
  },
});

// As stories desenham a tabela de pedidos dona do estado (`render`), sem args.
export const FiltrosEmCartao = meta.story({
  name: "Filtros em cartão",
  render: () => (
    <div className="p-2">
      <OrdersTable filterFields={orderFilters} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Os filtros ficam num cartão próprio acima da tabela; o filtro aplicado vira Chip com fechar. A grade de campos tem uma coluna, duas a partir de 448px e quatro a partir de 768px de largura do cartão. Com a tabela dentro de um `Card` (story Tudo junto), os filtros não abrem outro quadro: viram uma faixa com fio embaixo.",
      },
    },
  },
});

export const CabecalhoFixo = meta.story({
  name: "Cabeçalho fixo dentro de um cartão",
  render: () => (
    <div className="p-2">
      <Card title="Pedidos do mês" subtitle="64 pedidos, os mais recentes primeiro">
        <OrdersTable pageSize={50} stickyHeader className="[--data-table-max-height:24rem]" />
      </Card>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Com `stickyHeader`, a tabela rola por dentro até `--data-table-max-height` (aqui 24rem, pelo `className`) e o cabeçalho fica parado no topo. O fundo do cabeçalho e o do rodapé fixo são o do contêiner (`bg-surface`): dentro do Card, o do cartão.",
      },
    },
  },
});

export const Colunas = meta.story({
  name: "Mostrar e esconder colunas",
  render: () => (
    <div className="p-2">
      <OrdersTable columnVisibility />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O menu Colunas lista as colunas de dados; a de ações e a seleção não saem, nem a última coluna visível. A escolha é estado local da tabela.",
      },
    },
  },
});

// Fixa o par da barra (idioma e densidade) que a suíte não varia: assim o
// a11y das stories como testes passa por ele.
export const EmInglesCompacta = meta.story({
  name: "Em inglês e compacta",
  globals: { locale: "en-US", density: "compact" },
  render: () => (
    <div className="p-2">
      <OrdersTable columnVisibility />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A tabela com a barra em English (en-US) e densidade compacta: textos e formato de data e número trocam; a moeda continua a do provider.",
      },
    },
  },
});

export const LinhaExpansivel = meta.story({
  name: "Linha expansível",
  render: () => (
    <div className="p-2">
      <OrdersTable selectable renderExpanded={(row) => <OrderDetails row={row} />} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`renderExpanded` liga o botão de expandir em cada linha (com `aria-expanded` e `aria-controls`); o conteúdo abre logo abaixo, na largura da tabela.",
      },
    },
  },
});

export const LinhaExpansivelCelular = meta.story({
  ...LinhaExpansivel.input,
  name: "Linha expansível no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
});

const onItemClick = fn();

/** Tabela com clique na linha: o último pedido aberto aparece acima. */
function ClickableOrders() {
  const [opened, setOpened] = useState<OrderRow>();
  return (
    <div className="flex flex-col gap-3 p-2">
      <p role="status" aria-label="Último pedido aberto" className="text-ui text-muted-foreground">
        {opened
          ? `Abrindo o pedido ${opened.number} de ${opened.customer}`
          : "Nenhum pedido aberto"}
      </p>
      <OrdersTable
        selectable
        onItemClick={(row) => {
          onItemClick(row);
          setOpened(row);
        }}
      />
    </div>
  );
}

export const CliqueNaLinha = meta.story({
  name: "Clique na linha",
  render: () => <ClickableOrders />,
  // Integração no navegador, só pelo teclado: Enter na linha focada abre o
  // pedido dela, e o aviso acima da tabela diz qual.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Com seleção, a descrição soma "Espaço seleciona.".
    const firstRow = canvas.getAllByRole("row", {
      description:
        "Pressione Enter para abrir. Espaço seleciona. Use as setas para mudar de linha.",
    })[0];
    firstRow.focus();

    await userEvent.keyboard("{Enter}");
    await expect(onItemClick).toHaveBeenCalled();
    await expect(canvas.getByRole("status", { name: "Último pedido aberto" })).toHaveTextContent(
      /Abrindo o pedido PED-01204/,
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`onItemClick` torna a linha clicável. Caixa de seleção, menu de ações, botões e links dentro dela não disparam o clique. Pelo teclado, as linhas são uma parada de Tab só (as setas, Home e End andam entre elas), Enter abre e Espaço marca; a caixa fica fora do Tab. Para ir a outra página, prefira `itemHref` (ver Dados/DataTable). Com linha marcada, o clique marca em vez de abrir (ver Dados/DataTable/Seleção).",
      },
    },
  },
});

export const CliqueNaLinhaCelular = meta.story({
  ...CliqueNaLinha.input,
  name: "Clique na linha no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const TudoJunto = meta.story({
  name: "Tudo junto",
  render: () => (
    <div className="p-2">
      <Card title="Pedidos">
        <OrdersTable
          items={orders.slice(0, 40)}
          pageSize={25}
          filterFields={orderFilters}
          stickyHeader
          columnVisibility
          renderExpanded={(row) => <OrderDetails row={row} />}
          onItemClick={fn()}
          className="[--data-table-max-height:28rem]"
        />
      </Card>
    </div>
  ),
});

/** Alterna a primeira carga e o dado, com larguras declaradas: as colunas não mudam. */
function DeclaredWidths() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex flex-col gap-3 p-2">
      <div>
        <Button variant="tonal" size="sm" onClick={() => setLoading((value) => !value)}>
          {loading ? "Mostrar os pedidos" : "Voltar à primeira carga"}
        </Button>
      </div>
      <OrdersTable widths loading={loading} items={loading ? [] : undefined} />
    </div>
  );
}

export const LargurasDeclaradas = meta.story({
  name: "Larguras declaradas",
  render: () => <DeclaredWidths />,
  parameters: {
    docs: {
      description: {
        story:
          "Cada coluna de dados declara `width` (Pedido 9rem, Cliente 12rem, Produto 14rem, Situação 9rem, Itens 5rem): a tabela usa layout fixo, e a troca da primeira carga pelos pedidos não mexe em nenhuma coluna. O texto maior que a coluna corta, com tooltip. Abaixo de 672px de contêiner as larguras não pesam: as linhas viram cartões.",
      },
    },
  },
});

const shopNav: NavConfig = [
  {
    id: "shop",
    items: [
      { id: "orders", label: "Pedidos", icon: <PackageIcon />, href: "#pedidos", mobile: true },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "#clientes", mobile: true },
      { id: "products", label: "Produtos", icon: <TagIcon />, href: "#produtos", mobile: true },
      { id: "invoices", label: "Faturas", icon: <ReceiptIcon />, href: "#faturas", mobile: true },
    ],
  },
];

export const NoAppShellCelular = meta.story({
  name: "Na casca do app, no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => (
    <AppShell
      appBar={<AppBar brand="Loja" />}
      start={<Drawer nav={shopNav} activeId="orders" />}
      mobileNav={<BottomNav nav={shopNav} activeId="orders" />}
    >
      <div className="p-4">
        <OrdersTable pageSize={25} />
      </div>
    </AppShell>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 768px a casca (`AppShell`) troca a drawer pelo botão de menu da app bar e mostra a `BottomNav` flutuante; a casca reserva embaixo a folga dela (`--shell-bottom-inset`). Abaixo de 672px de contêiner a tabela vira cartões e o rodapé (total, itens por página e paginação) não fica preso à base da tela: ele segue o fim da lista, acima da barra, e não cobre os cartões ao rolar.",
      },
    },
  },
  // O fim do conteúdo rolado até o fundo fica acima da barra inferior.
  play: async ({ canvas }) => {
    const main = canvas.getByRole("main");
    main.scrollTop = main.scrollHeight;
    const footer = canvas.getByRole("navigation", { name: "Paginação" });
    const bar = canvas.getByRole("navigation", { name: "Navegação principal" });
    await expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      bar.getBoundingClientRect().top,
    );
  },
});

export const Customizado = meta.story({
  render: () => (
    <div className="p-2">
      <OrdersTable
        selectable
        filterFields={orderFilters}
        renderExpanded={(row) => <OrderDetails row={row} />}
        className="rounded-xl border border-border p-3"
        classNames={{
          summary: "rounded-md bg-muted px-3",
          bulkBar: "border-primary",
          headerCell: "bg-muted",
          row: "even:bg-muted/40",
          cell: "align-top",
          card: "@max-2xl:rounded-md @max-2xl:shadow-sm",
          expanded: "bg-muted/40",
          footer: "border-t-2",
        }}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`summary`, `bulkBar`, `table`, `headerCell`, `row`, `cell`, `card`, `expanded`, `bottom` e `footer`, listadas em `dataTableParts`), somadas às do kit: aqui a faixa do total ganha fundo, o cabeçalho fica tonal, as linhas pares se destacam e o rodapé tem fio mais grosso. A raiz segue no `className`. Abaixo de 672px de contêiner (`@2xl`) cada linha vira cartão: `card` é o mesmo `<tr>` de `row`, e a classe que vale só no cartão leva o prefixo `@max-2xl:` (o merge só resolve o conflito dentro da mesma variante, então `@max-2xl:rounded-md` vence o `@max-2xl:rounded-xl` do kit). Os filtros seguem a chave `TableFilters` dos padrões. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `DataTable`); no conflito, vence a da instância.",
      },
    },
  },
});

export const CustomizadoCelular = meta.story({
  ...Customizado.input,
  name: "Customizado no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const RodapeAlinhado = meta.story({
  name: "Rodapé alinhado",
  render: () => (
    <div className="p-2">
      <OrdersTable items={orders.slice(0, 40)} />
    </div>
  ),
  globals: { viewport: { value: "desktop", isRotated: false } },
  // Desktop (acima de `@2xl`, 672px de contêiner): o rodapé cabe numa linha, com
  // "Itens por página", o intervalo e a paginação (à direita) no mesmo centro vertical.
  // Abaixo de `@2xl` ele pode quebrar em duas linhas.
  play: async ({ canvas }) => {
    const center = (element: HTMLElement) => {
      const box = element.getBoundingClientRect();
      return box.top + box.height / 2;
    };
    const label = canvas.getByText("Itens por página");
    const range = canvas.getByText("1–10 de 40");
    const pagination = canvas.getByRole("navigation", { name: "Paginação" });
    await expect(Math.abs(center(label) - center(range))).toBeLessThanOrEqual(1);
    await expect(Math.abs(center(pagination) - center(range))).toBeLessThanOrEqual(1);
  },
  parameters: {
    docs: {
      description: {
        story:
          "O rodapé numa linha, acima de `@2xl` (672px do contêiner): itens por página com o seletor, o intervalo e a paginação à direita, todos no mesmo centro vertical. Abaixo do breakpoint pode quebrar em duas linhas. A variante da paginação do rodapé vem só dos padrões (`KitDefaults.Pagination`).",
      },
    },
  },
});

export const TopoComSlot = meta.story({
  name: "Topo com slot",
  render: () => (
    <div className="p-2">
      <OrdersTable
        items={orders.slice(0, 40)}
        filterFields={orderFilters}
        slots={{
          summary: ({ total, filters }) =>
            filters === 0
              ? `${total} pedidos`
              : `${total} pedidos · ${filters} ${filters === 1 ? "filtro" : "filtros"}`,
        }}
      />
    </div>
  ),
  // O slot `summary` troca o texto do topo e recebe o total e quantos filtros há.
  play: async ({ canvas }) => {
    await expect(canvas.getByText("40 pedidos")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Cliente" }), "Ana");
    await expect(await canvas.findByText("8 pedidos · 1 filtro")).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story:
          'O slot `summary` da `DataTable` troca o resumo do topo (padrão: "40 itens · 2 filtros"); a função recebe `TableTextVars` (`total`, `filters`, `selected`, intervalo e página). O slot `pageInfo` faz o mesmo com o intervalo do rodapé.',
      },
    },
  },
});

interface ProductRow {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price: number;
}

const catalog: ProductRow[] = [
  {
    id: "p01",
    name: "Caneca de cerâmica 350 ml",
    sku: "CAN-0350",
    category: "Cozinha",
    stock: 42,
    price: 39.9,
  },
  {
    id: "p02",
    name: "Garrafa térmica inox 1 L",
    sku: "GAR-1000",
    category: "Cozinha",
    stock: 6,
    price: 129,
  },
  {
    id: "p03",
    name: "Mochila de lona para notebook 15,6 polegadas",
    sku: "MOC-1560",
    category: "Escritório",
    stock: 0,
    price: 219.9,
  },
  {
    id: "p04",
    name: "Caderno pontilhado A5",
    sku: "CAD-A5PT",
    category: "Papelaria",
    stock: 118,
    price: 34.5,
  },
  {
    id: "p05",
    name: "Luminária de mesa articulada",
    sku: "LUM-0021",
    category: "Escritório",
    stock: 3,
    price: 189,
  },
  {
    id: "p06",
    name: "Caneta gel 0,7 mm (caixa com 12)",
    sku: "CAN-GEL7",
    category: "Papelaria",
    stock: 54,
    price: 48,
  },
  {
    id: "p07",
    name: "Tábua de corte de bambu",
    sku: "TAB-0300",
    category: "Cozinha",
    stock: 9,
    price: 72.9,
  },
  {
    id: "p08",
    name: "Suporte para monitor",
    sku: "SUP-0450",
    category: "Escritório",
    stock: 14,
    price: 159.9,
  },
];

const productColumns: ColumnConfig<ProductRow>[] = [
  { id: "name", header: "Produto", type: "text", priority: 1 },
  {
    id: "sku",
    header: "SKU",
    type: "custom",
    priority: 2,
    cell: (row) => <span className="font-mono text-meta">{row.sku}</span>,
  },
  { id: "category", header: "Categoria", type: "text", priority: 2 },
  { id: "stock", header: "Estoque", type: "number", format: "integer", priority: 2 },
  { id: "price", header: "Preço", type: "number", format: "currency", priority: 2 },
];

// "Estoque abaixo de" não é coluna: o `filter` do campo diz a regra.
const productFilters: DataTableFilterField<ProductRow>[] = [
  {
    type: "number",
    name: "stockBelow",
    label: "Estoque abaixo de",
    filter: (product, value) => product.stock < Number(value),
  },
  {
    type: "select",
    name: "category",
    label: "Categoria",
    options: [
      { value: "Cozinha", label: "Cozinha" },
      { value: "Escritório", label: "Escritório" },
      { value: "Papelaria", label: "Papelaria" },
    ],
  },
];

export const BuscaEFiltroProprio = meta.story({
  name: "Busca e filtro próprio",
  render: () => (
    <div className="p-2">
      <DataTable
        items={catalog}
        columns={productColumns}
        search={{ keys: ["name", "sku"], placeholder: "Nome ou SKU" }}
        filterFields={productFilters}
        empty={{ title: "Nenhum produto ainda" }}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`search` põe o campo de busca na faixa dos filtros: aqui ele procura no nome e no SKU (`keys`), sem caixa nem acento. A busca conta como filtro no resumo, vira a pílula “Buscar: termo” e sai com “Limpar filtros”. “Estoque abaixo de” não é coluna: o `filter` do campo diz a regra.",
      },
    },
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Buscar" }), "can-");
    await expect(await canvas.findByText("2 itens · 1 filtro")).toBeVisible();
    // A pílula entra com fade: visível quando a animação assenta.
    await waitFor(() => expect(canvas.getByText("Buscar: can-")).toBeVisible());
  },
});
