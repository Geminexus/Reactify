import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { MapPinIcon, PackageIcon, ReceiptIcon, TagIcon, TruckIcon, UsersIcon } from "lucide-react";

import { DataTable, type DataTableProps } from "./data-table";
import { OrdersTable, orders, type OrderRow } from "../../../docs/orders-table.fixture";
import { Button } from "../../actions/button/button";
import { Card } from "../../content/card/card";
import { AppBar } from "../../shell/app-bar/app-bar";
import { AppShell } from "../../shell/app-shell/app-shell";
import { BottomNav } from "../../shell/bottom-nav/bottom-nav";
import { Drawer } from "../../shell/drawer/drawer";
import type { NavConfig } from "../../shell/nav/nav";
import { Chip } from "../../content/chip/chip";
import type { FilterFieldConfig } from "../table-filters";
import preview from "../../../../../../apps/docs/.storybook/preview";

// Os recursos da DataTable sobre os pedidos de exemplo: filtros em cartão,
// cabeçalho fixo, colunas, linha expansível, clique na linha e larguras.

const orderFilters: FilterFieldConfig[] = [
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
          "Abaixo de 672px de contêiner (`@2xl`) cada linha vira cartão: o cabeçalho some (o fixo também), o botão Detalhes desce para o pé do cartão e o conteúdo expandido continua o cartão; o cartão inteiro é clicável quando há `onRowClick`.",
      },
    },
  },
});

// As stories desenham a tabela de pedidos dona do estado (`render`), sem args.
export const FiltrosEmCartao = meta.story({
  name: "Filtros em cartão",
  render: () => (
    <div className="p-2">
      <OrdersTable filters={orderFilters} />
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

const onRowClick = fn();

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
        onRowClick={(row) => {
          onRowClick(row);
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
      description: "Pressione Enter para abrir. Espaço seleciona.",
    })[0];
    firstRow.focus();

    await userEvent.keyboard("{Enter}");
    await expect(onRowClick).toHaveBeenCalled();
    await expect(canvas.getByRole("status", { name: "Último pedido aberto" })).toHaveTextContent(
      /Abrindo o pedido PED-01204/,
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`onRowClick` torna a linha clicável. Caixa de seleção, menu de ações, botões e links dentro dela não disparam o clique. Pelo teclado, Tab chega na linha e Enter abre. Com linha marcada, o clique marca em vez de abrir (ver Dados/DataTable/Seleção).",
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
          rows={orders.slice(0, 40)}
          pageSize={25}
          filters={orderFilters}
          stickyHeader
          columnVisibility
          renderExpanded={(row) => <OrderDetails row={row} />}
          onRowClick={fn()}
          className="[--data-table-max-height:28rem]"
        />
      </Card>
    </div>
  ),
});
const pending: DataTableProps<OrderRow>["query"] = {
  status: "pending",
  error: null,
  isFetching: false,
  refetch: fn(),
};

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
      <OrdersTable widths query={loading ? pending : undefined} />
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
        filters={orderFilters}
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
          "Classes por parte com `classNames` (`summary`, `bulkBar`, `table`, `headerCell`, `row`, `cell`, `card`, `expanded` e `footer`, listadas em `dataTableParts`), somadas às do kit: aqui a faixa do total ganha fundo, o cabeçalho fica tonal, as linhas pares se destacam e o rodapé tem fio mais grosso. A raiz segue no `className`. Abaixo de 672px de contêiner (`@2xl`) cada linha vira cartão: `card` é o mesmo `<tr>` de `row`, e a classe que vale só no cartão leva o prefixo `@max-2xl:` (o merge só resolve o conflito dentro da mesma variante, então `@max-2xl:rounded-md` vence o `@max-2xl:rounded-xl` do kit). Os filtros seguem a chave `TableFilters` dos padrões. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `DataTable`); no conflito, vence a da instância.",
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
      <OrdersTable rows={orders.slice(0, 40)} />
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
          "O rodapé numa linha, acima de `@2xl` (672px do contêiner): itens por página com o seletor, o intervalo e a paginação à direita, todos no mesmo centro vertical. Abaixo do corte pode quebrar em duas linhas. A variante da paginação do rodapé vem só dos padrões (`KitDefaults.Pagination`).",
      },
    },
  },
});

export const TopoComSlot = meta.story({
  name: "Topo com slot",
  render: () => (
    <div className="p-2">
      <OrdersTable
        rows={orders.slice(0, 40)}
        filters={orderFilters}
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
