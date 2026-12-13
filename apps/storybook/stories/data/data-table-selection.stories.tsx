import { useState } from "react";
import { ArchiveIcon, SendIcon, TruckIcon } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { DataTable } from "@geminexus/reactify/components/data/data-table/data-table";
import {
  InvoicesTable,
  PanelFiltersTable,
  type InvoiceRow,
  ServerOrdersTable,
  customerColumns,
  customers,
} from "./data-table-selection.fixtures";
import { OrdersTable } from "./orders-table.fixture";
import { preloadTableParts } from "./preload-table-parts.fixture";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";

// A seleção de linhas da DataTable: múltipla (fundo tingido, fio à esquerda e
// barra de lote do tema oposto) e única (radio, contorno e elevação leve).

const meta = preview.meta({
  title: "Dados/DataTable/Seleção",
  component: DataTable,
  // Os recursos opcionais da tabela baixados antes do render (o fixture diz por quê).
  loaders: [preloadTableParts],
  parameters: {
    // A tabela ocupa a largura toda; cada story põe a própria moldura (`p-2`).
    layout: "fullscreen",
    docs: {
      description: {
        component: "A seleção de linhas da DataTable: caixa, radio, clique na linha e Espaço.",
      },
    },
  },
});

const openOrder = fn();

/** Ações da barra de lote dos pedidos marcados. */
const orderBulkActions = () => [
  { id: "ship", label: "Despachar", icon: <TruckIcon />, onSelect: fn() },
  { id: "archive", label: "Arquivar", icon: <ArchiveIcon />, onSelect: fn() },
];

/** As linhas de dados (sem a do cabeçalho). */
function bodyRows(canvasElement: HTMLElement): HTMLTableRowElement[] {
  return Array.from(canvasElement.querySelectorAll<HTMLTableRowElement>("tbody > tr"));
}

/** A luminosidade OKLCH de uma cor calculada (`oklch(L C H)`). */
function lightness(color: string): number {
  const match = /^oklch\(([\d.]+)/.exec(color);
  if (!match) throw new Error(`Cor fora de OKLCH: ${color}`);
  return Number(match[1]);
}

export const SelecaoMultipla = meta.story({
  name: "Seleção múltipla",
  render: () => (
    <div className="p-2">
      <OrdersTable onItemClick={openOrder} selection={{ bulkActions: orderBulkActions }} />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    openOrder.mockClear();
    const [first, second, third, fourth] = bodyRows(canvasElement);
    const secondTop = second.getBoundingClientRect().top;

    await userEvent.click(
      (await canvas.findAllByRole("checkbox", { name: "Selecionar Ana Souza" }))[0],
    );
    await expect(first).toHaveAttribute("aria-selected", "true");
    // A barra de lote aparece sem empurrar as linhas: o próximo clique cai onde se mirou.
    await expect(await canvas.findByRole("region", { name: "Ações em lote" })).toBeVisible();
    await expect(Math.abs(second.getBoundingClientRect().top - secondTop)).toBeLessThanOrEqual(1);
    // Nem cobre o rodapé: o centro do botão de próxima página é dele mesmo.
    const nextPage = await canvas.findByRole("button", { name: "Próxima página" });
    nextPage.scrollIntoView({ block: "center" });
    const spot = nextPage.getBoundingClientRect();
    const hit = document.elementFromPoint(spot.left + spot.width / 2, spot.top + spot.height / 2);
    await expect(nextPage.contains(hit)).toBe(true);

    // Com uma marcada, o clique na linha marca em vez de abrir.
    await userEvent.click(canvas.getAllByText("Bruno Lima")[0]);
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(openOrder).not.toHaveBeenCalled();

    third.focus();
    await userEvent.keyboard(" ");
    await expect(third).toHaveAttribute("aria-selected", "true");
    await expect(await canvas.findByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "3 selecionadas",
    );

    // 1A: fundo tingido e fio por dentro da célula da caixa; a linha solta fica sem os dois.
    await waitFor(() =>
      expect(getComputedStyle(first).backgroundColor).not.toBe(
        getComputedStyle(fourth).backgroundColor,
      ),
    );
    await waitFor(() => expect(getComputedStyle(first.cells[0]).boxShadow).toContain("inset"));
    await expect(getComputedStyle(fourth.cells[0]).boxShadow).toBe("none");

    // A barra é do tema oposto: luminosidade do fundo longe da do fundo da página.
    const bar = await canvas.findByRole("region", { name: "Ações em lote" });
    // O token é uma cor relativa (`oklch(from var(--neutral) …)`): lê a cor
    // calculada de um elemento com o fundo da página, não a propriedade crua.
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--background)";
    canvasElement.append(probe);
    const page = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(
      Math.abs(lightness(getComputedStyle(bar).backgroundColor) - lightness(page)),
    ).toBeGreaterThan(0.5);
  },
});

export const SelecaoUnica = meta.story({
  name: "Seleção única",
  render: () => (
    <div className="p-2">
      <OrdersTable onItemClick={openOrder} selection={{ mode: "single" }} />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    openOrder.mockClear();
    const [first, second, third] = bodyRows(canvasElement);
    // Os radios chegam sob demanda (`lazy`): espera o primeiro antes do resto.
    await canvas.findAllByRole("radio");
    const radio = (name: string) => canvas.getAllByRole("radio", { name: `Selecionar ${name}` })[0];

    await userEvent.click(radio("Ana Souza"));
    await expect(first).toHaveAttribute("aria-selected", "true");

    await userEvent.click(radio("Bruno Lima"));
    await expect(first).toHaveAttribute("aria-selected", "false");
    await expect(second).toHaveAttribute("aria-selected", "true");

    await userEvent.tab();
    third.focus();
    await userEvent.keyboard(" ");
    await expect(second).toHaveAttribute("aria-selected", "false");
    await expect(third).toHaveAttribute("aria-selected", "true");
    await expect(openOrder).not.toHaveBeenCalled();

    // Escolhida e focada pelo teclado: o anel de foco (2px, por dentro) vence o contorno.
    await expect(third).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(third).outlineWidth).toBe("2px"));
    await expect(getComputedStyle(third).outlineOffset).toBe("-2px");

    // 1C sem foco: contorno de 1px e o tom leve da primária, só na escolhida.
    third.blur();
    await waitFor(() => expect(getComputedStyle(third).outlineWidth).toBe("1px"));
    await expect(getComputedStyle(third).outlineStyle).toBe("solid");
    await expect(getComputedStyle(first).outlineStyle).toBe("none");
    await waitFor(() =>
      expect(getComputedStyle(third).backgroundColor).not.toBe(
        getComputedStyle(first).backgroundColor,
      ),
    );

    // Marcar a mesma de novo desmarca; sem marcada, Enter e clique abrem.
    await userEvent.click(radio("Carla Dias"));
    await expect(third).toHaveAttribute("aria-selected", "false");
    await userEvent.click(canvas.getAllByText("Diego Rocha")[0]);
    await expect(openOrder).toHaveBeenCalledTimes(1);
  },
});

export const SelecaoMultiplaCelular = meta.story({
  name: "Seleção múltipla no celular",
  render: () => (
    <div className="p-2">
      <OrdersTable onItemClick={openOrder} selection={{ bulkActions: orderBulkActions }} />
    </div>
  ),
  globals: { viewport: { value: "celular", isRotated: false } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [first, second] = bodyRows(canvasElement);

    await userEvent.click(
      (await canvas.findAllByRole("checkbox", { name: "Selecionar Ana Souza" }))[0],
    );

    // No cartão, o fio vira a borda esquerda e o fundo tingido vence o do cartão.
    // A troca de cor e borda passa por uma transição: espera ela assentar.
    await waitFor(() => expect(getComputedStyle(first).borderInlineStartWidth).toBe("3px"));
    await expect(getComputedStyle(second).borderInlineStartWidth).toBe("1px");
    await waitFor(() =>
      expect(getComputedStyle(first).backgroundColor).not.toBe(
        getComputedStyle(second).backgroundColor,
      ),
    );
  },
});

export const Customizado = meta.story({
  render: () => (
    <div className="p-2">
      <OrdersTable
        selection={{ bulkActions: orderBulkActions }}
        // Barra de lote sem cantos, colada à tabela; linhas mais altas para toque e a
        // marcada no fundo de destaque (`accent`) no lugar da primária tingida. No
        // cartão (abaixo do `cardBelow`), a mesma troca vai com `table-card:data-selected:`.
        classNames={{
          bulkBar: "rounded-none border-x-0",
          // O grupo preso (faixa e rodapé) com vão menor entre os dois.
          bottom: "gap-1",
          row: "h-14 data-selected:bg-accent dark:data-selected:bg-accent table-card:data-selected:bg-accent table-card:dark:data-selected:bg-accent",
        }}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      (await canvas.findAllByRole("checkbox", { name: "Selecionar Ana Souza" }))[0],
    );
    const bar = await canvas.findByRole("region", { name: "Ações em lote" });
    await expect(bar).toHaveClass("rounded-none");
    await expect(bar.parentElement).toHaveClass("gap-1");
    await expect(bar.parentElement).not.toHaveClass("gap-3");
    const [first] = bodyRows(canvasElement);
    await expect(first).toHaveClass(
      "h-14",
      "data-selected:bg-accent",
      "table-card:data-selected:bg-accent",
    );
    await expect(first).not.toHaveClass("data-selected:bg-primary/10");
    await expect(first).not.toHaveClass("table-card:data-selected:bg-primary/10");
  },
});

/** Cliente escolhido na página de pedido: tabela de seleção única e o "Continuar". */
function CustomerPicker({ onContinue }: { onContinue: (id: string) => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <div className="p-2">
      <Card
        title="Para quem é o pedido?"
        subtitle="Escolha um cliente para continuar"
        actions={
          <Button
            variant="flat"
            color="primary"
            disabled={selected.length === 0}
            onClick={() => onContinue(selected[0])}
          >
            Continuar
          </Button>
        }
      >
        <DataTable
          items={customers}
          columns={customerColumns}
          empty={{ title: "Nenhum cliente ainda" }}
          selection={{ mode: "single", selected, onSelectedChange: setSelected }}
        />
      </Card>
    </div>
  );
}

const continueWith = fn();

export const EscolherUmCliente = meta.story({
  name: "Escolher um cliente",
  render: () => <CustomerPicker onContinue={continueWith} />,
  play: async ({ canvas, userEvent }) => {
    continueWith.mockClear();
    const next = canvas.getByRole("button", { name: "Continuar" });
    // Os radios chegam sob demanda (`lazy`): espera o primeiro antes do resto.
    await canvas.findAllByRole("radio");
    const radio = (name: string) => canvas.getAllByRole("radio", { name: `Selecionar ${name}` })[0];
    await expect(next).toBeDisabled();

    await userEvent.click(radio("Ana Souza"));
    await expect(next).toBeEnabled();

    // Sem `onItemClick`, clicar na célula escolhe: trocar de cliente move a escolha.
    await userEvent.click(canvas.getAllByText("Carla Dias")[0]);
    await expect(radio("Ana Souza")).not.toBeChecked();
    await expect(radio("Carla Dias")).toBeChecked();
    await userEvent.click(next);
    await expect(continueWith).toHaveBeenCalledWith("customer_3");

    // Marcar o mesmo cliente de novo desmarca, e o botão desabilita.
    await userEvent.click(radio("Carla Dias"));
    await expect(next).toBeDisabled();
  },
});

export const AcoesEmLoteEmPedidos = meta.story({
  name: "Ações em lote em pedidos",
  render: () => (
    <div className="p-2">
      <OrdersTable
        selection={{
          bulkActions: () => [
            { id: "invoice", label: "Faturar", onSelect: fn() },
            { id: "cancel", label: "Cancelar", destructive: true, onSelect: fn() },
          ],
        }}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const pick = async (index: number) =>
      userEvent.click(
        (await canvas.findAllByRole("checkbox", { name: /^Selecionar (?!todas)/ }))[index],
      );

    await pick(0);
    await pick(1);
    await userEvent.click(await canvas.findByRole("button", { name: "Página 2" }));
    await pick(0);

    // Duas da página 1 e uma da 2: a contagem soma as páginas.
    const bar = await canvas.findByRole("region", { name: "Ações em lote" });
    await expect(bar).toHaveTextContent("3 selecionadas");
    await expect(within(bar).getByRole("button", { name: "Faturar" })).toBeInTheDocument();

    // Ordenar mantém as três.
    await userEvent.click(canvas.getByRole("button", { name: "Cliente" }));
    await expect(await canvas.findByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "3 selecionadas",
    );
  },
});

const selectedOnServer = fn();

export const ServidorFiltroLimpaASelecao = meta.story({
  name: "Servidor: filtro limpa a seleção",
  render: () => <ServerOrdersTable onSelectedChange={selectedOnServer} />,
  play: async ({ canvas, userEvent }) => {
    selectedOnServer.mockClear();
    const pick = async (index: number) =>
      userEvent.click(
        (await canvas.findAllByRole("checkbox", { name: /^Selecionar (?!todas)/ }))[index],
      );

    await pick(0);
    await userEvent.click(await canvas.findByRole("button", { name: "Página 2" }));
    await pick(0);
    await expect(await canvas.findByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "2 selecionadas",
    );

    // O servidor só conhece a página: trocar o filtro esvazia a seleção.
    await userEvent.type(await canvas.findByRole("textbox", { name: "Cliente" }), "Ana");
    await waitFor(() =>
      expect(canvas.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument(),
    );
    await expect(selectedOnServer).toHaveBeenLastCalledWith([]);
  },
});

/**
 * Três passos da escala de espaçamento (`--spacing(3)`) em px, como o navegador
 * resolve: 12px na escala 1, 12,8px no celular (1,0667). A faixa de lote segue a
 * escala da interface, então o esperado sai dela, não de um literal.
 */
function spacingThree(canvasElement: HTMLElement): number {
  const probe = document.createElement("div");
  probe.style.width = "calc(var(--spacing) * 3)";
  canvasElement.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}

/** A faixa de lote e o rodapé da tabela. */
function bottomParts(canvasElement: HTMLElement) {
  const bar = within(canvasElement).getByRole("region", { name: "Ações em lote" });
  const footer = canvasElement.querySelector<HTMLElement>('[data-slot="data-table-footer"]');
  if (!footer) throw new Error("Rodapé da tabela não encontrado");
  return { bar, footer };
}

/** Marca a fatura do meio da lista, com ela no centro da tela. */
async function checkMiddleInvoice(
  canvasElement: HTMLElement,
  click: (element: Element) => Promise<void>,
) {
  const middle = bodyRows(canvasElement)[24];
  middle.scrollIntoView({ block: "center" });
  await click(await within(middle).findByRole("checkbox"));
  await expect(middle).toHaveAttribute("aria-selected", "true");
}

export const FaixaPresa = meta.story({
  name: "Faixa de lote presa",
  render: () => (
    <div className="p-2">
      <InvoicesTable />
    </div>
  ),
  globals: { viewport: { value: "xl", isRotated: false } },
  play: async ({ canvasElement, userEvent }) => {
    await checkMiddleInvoice(canvasElement, (element) => userEvent.click(element));

    // Com a tabela rolada até o meio, a faixa fica na tela, 12px acima do rodapé preso.
    await waitFor(() => {
      const { bar, footer } = bottomParts(canvasElement);
      const barBox = bar.getBoundingClientRect();
      const footerBox = footer.getBoundingClientRect();
      expect(barBox.top).toBeGreaterThanOrEqual(0);
      expect(footerBox.bottom).toBeLessThanOrEqual(window.innerHeight + 1);
      expect(Math.round(footerBox.top - barBox.bottom)).toBe(
        Math.round(spacingThree(canvasElement)),
      );
    });
  },
});

export const FaixaPresaNoCelular = meta.story({
  name: "Faixa de lote presa no celular",
  render: () => (
    <div className="p-2">
      <InvoicesTable />
    </div>
  ),
  globals: { viewport: { value: "celular", isRotated: false } },
  play: async ({ canvasElement, userEvent }) => {
    await checkMiddleInvoice(canvasElement, (element) => userEvent.click(element));

    // No cartão o rodapé não prende: a faixa prende sozinha, um `--spacing(3)` acima da base (12px na escala 1).
    await waitFor(() => {
      const barBox = bottomParts(canvasElement).bar.getBoundingClientRect();
      expect(barBox.top).toBeGreaterThanOrEqual(0);
      expect(Math.round(window.innerHeight - barBox.bottom)).toBe(
        Math.round(spacingThree(canvasElement)),
      );
    });
    // Alvo de toque de 44px no "Limpar seleção".
    const clear = within(bottomParts(canvasElement).bar).getByRole("button", {
      name: "Limpar seleção",
    });
    await expect(clear.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    // Sem espaço ao lado, a ação desce para a linha de baixo: nada se encavala.
    const send = within(bottomParts(canvasElement).bar).getByRole("button", {
      name: "Enviar cobrança",
    });
    await expect(send.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      clear.getBoundingClientRect().bottom,
    );
  },
});

/** Destaca a vencida na tabela e no cartão (`table-card:` vence o fundo do cartão). */
const overdueRow = (invoice: InvoiceRow) =>
  invoice.status === "overdue" ? "bg-state-danger/50 table-card:bg-state-danger/50" : undefined;

export const FaturaVencida = meta.story({
  name: "Fatura vencida e paga travada",
  render: () => (
    <div className="p-2">
      <InvoicesTable
        pageSize={10}
        rowClassName={overdueRow}
        selection={{
          isSelectable: (invoice) => invoice.status !== "paid",
          bulkActions: () => [
            { id: "remind", label: "Enviar cobrança", icon: <SendIcon />, onSelect: fn() },
          ],
        }}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [open, paid, , overdue] = bodyRows(canvasElement);

    // A vencida ganha o fundo do `rowClassName`; a paga tem a caixa desabilitada.
    await expect(getComputedStyle(overdue).backgroundColor).not.toBe(
      getComputedStyle(open).backgroundColor,
    );
    const paidBox = await within(paid).findByRole("checkbox");
    await expect(paidBox).toHaveAttribute("aria-disabled", "true");
    // A caixa travada esmaece (a do primitivo, um `span` do Base UI).
    await waitFor(() => expect(getComputedStyle(paidBox).opacity).toBe("0.5"));

    // Marcar a página deixa as pagas de fora: 6 das 10.
    await userEvent.click(
      await canvas.findByRole("checkbox", { name: "Selecionar todas desta página" }),
    );
    await expect(paid).toHaveAttribute("aria-selected", "false");
    await expect(await canvas.findByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "6 selecionadas",
    );
  },
});

const invoiceStatusFilter = [
  {
    type: "select" as const,
    name: "status",
    label: "Situação",
    options: [
      { value: "open", label: "Em aberto" },
      { value: "paid", label: "Paga" },
      { value: "overdue", label: "Vencida" },
    ],
  },
];

export const SelecionarOsFiltrados = meta.story({
  name: "Selecionar os filtrados",
  render: () => (
    <div className="p-2">
      <InvoicesTable
        pageSize={10}
        filterFields={invoiceStatusFilter}
        defaultState={{ filters: { status: "open" } }}
        selection={{
          strategy: "filtered",
          bulkActions: () => [
            { id: "remind", label: "Enviar cobrança", icon: <SendIcon />, onSelect: fn() },
          ],
        }}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("checkbox", { name: "Selecionar todas desta página" }),
    );
    // Página inteira marcada e mais faturas em aberto do que a página: o resumo oferece todas.
    await userEvent.click(await canvas.findByRole("button", { name: "Selecionar os 24" }));
    // O botão some; o foco vai à contagem da faixa, não ao `body`.
    await expect(canvas.getByText("24 selecionadas")).toHaveFocus();
    await expect(await canvas.findByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "24 selecionadas",
    );
    await expect(canvas.queryByRole("button", { name: /^Selecionar os/ })).not.toBeInTheDocument();
  },
});

export const SelecionarOsFiltradosCelular = meta.story({
  ...SelecionarOsFiltrados.input,
  name: "Selecionar os filtrados no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    // No cartão, o cabeçalho vira a barra acima da lista: a mesma caixa da página
    // (uma só na árvore), agora com o texto à vista.
    const pageBox = await canvas.findByRole("checkbox", { name: "Selecionar todas desta página" });
    const pageLabel = pageBox.closest("label");
    await expect(pageLabel?.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    // Alinhada às caixas dos cartões.
    const firstRowBox = canvas.getAllByRole("checkbox", {
      name: /^Selecionar (?!todas desta página)/,
    })[0];
    await expect(
      Math.abs(pageBox.getBoundingClientRect().left - firstRowBox.getBoundingClientRect().left),
    ).toBeLessThan(1);

    // O alvo de 44px é o rótulo inteiro: tocar no texto marca a página.
    await userEvent.click(canvas.getByText("Selecionar todas desta página"));
    await expect(pageBox).toBeChecked();
    const selectAll = await canvas.findByRole("button", { name: "Selecionar os 24" });
    await expect(selectAll.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await userEvent.click(selectAll);
    await expect(canvas.getByText("24 selecionadas")).toHaveFocus();
    await expect(canvas.queryByRole("button", { name: /^Selecionar os/ })).not.toBeInTheDocument();
  },
});

const appliedFilters = fn();

export const FiltrosNoCelular = meta.story({
  name: "Filtros no celular",
  render: () => <PanelFiltersTable onApply={appliedFilters} />,
  globals: { viewport: { value: "celular", isRotated: false } },
  play: async ({ canvasElement, canvas, userEvent }) => {
    appliedFilters.mockClear();
    const body = within(canvasElement.ownerDocument.body);

    // Só a busca fica na barra; o painel guarda Situação, Cliente e Período.
    await expect(canvas.getByRole("textbox", { name: "Buscar pedido" })).toBeInTheDocument();
    await expect(canvas.queryByRole("combobox", { name: "Situação" })).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: /^Filtros/ }));
    const dialog = await body.findByRole("dialog", { name: "Filtros" });
    await userEvent.click(within(dialog).getByRole("combobox", { name: "Situação" }));
    await userEvent.click(await body.findByRole("option", { name: "Pago" }));
    await expect(appliedFilters).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: "Aplicar" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(appliedFilters).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: "paid" }),
    );

    // O botão passa a contar o filtro, e reabrir o painel mostra o valor aplicado.
    await userEvent.click(canvas.getByRole("button", { name: "Filtros 1 ativo" }));
    const reopened = await body.findByRole("dialog", { name: "Filtros" });
    await expect(within(reopened).getByRole("combobox", { name: "Situação" })).toHaveTextContent(
      "Pago",
    );

    // Termina com o painel fechado: o axe mede o botão com a contagem.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
});
