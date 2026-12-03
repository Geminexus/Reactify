import { useState } from "react";
import { ArchiveIcon, TruckIcon } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { DataTable } from "./data-table";
import {
  PanelFiltersTable,
  ServerOrdersTable,
  customerColumns,
  customers,
} from "./data-table-selection.fixtures";
import { OrdersTable } from "../../../docs/orders-table.fixture";
import { Button } from "../../actions/button/button";
import { Card } from "../../content/card/card";
import preview from "../../../../../../apps/docs/.storybook/preview";

// A seleção de linhas da DataTable: múltipla (fundo tingido, fio à esquerda e
// barra de lote do tema oposto) e única (radio, contorno e elevação leve).

const meta = preview.meta({
  title: "Dados/DataTable/Seleção",
  component: DataTable,
  parameters: {
    // A tabela ocupa a largura toda; cada story põe a própria moldura (`p-2`).
    layout: "fullscreen",
    docs: {
      subtitle: "Marcar linhas pela caixa, pelo radio, pelo clique na linha e pelo Espaço.",
      description: {
        component:
          "Com alguma linha marcada, clicar na linha marca ou desmarca e o `onRowClick` não dispara; sem nenhuma marcada, o clique abre. Na linha focada, Espaço marca e Enter abre. Abaixo de 672px de contêiner (`@2xl`) cada linha vira cartão, e o fio da linha marcada vira a borda esquerda do cartão.",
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
      <OrdersTable onRowClick={openOrder} selection={{ bulkActions: orderBulkActions }} />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    openOrder.mockClear();
    const [first, second, third, fourth] = bodyRows(canvasElement);
    const secondTop = second.getBoundingClientRect().top;

    await userEvent.click(canvas.getAllByRole("checkbox", { name: "Selecionar Ana Souza" })[0]);
    await expect(first).toHaveAttribute("aria-selected", "true");
    // A barra de lote aparece sem empurrar as linhas: o próximo clique cai onde se mirou.
    await expect(canvas.getByRole("region", { name: "Ações em lote" })).toBeVisible();
    await expect(Math.abs(second.getBoundingClientRect().top - secondTop)).toBeLessThanOrEqual(1);
    // Nem cobre o rodapé: o centro do botão de próxima página é dele mesmo.
    const nextPage = canvas.getByRole("button", { name: "Próxima página" });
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
    await expect(canvas.getByRole("region", { name: "Ações em lote" })).toHaveTextContent(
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
    const bar = canvas.getByRole("region", { name: "Ações em lote" });
    const page = getComputedStyle(document.documentElement).getPropertyValue("--background");
    await expect(
      Math.abs(lightness(getComputedStyle(bar).backgroundColor) - lightness(page.trim())),
    ).toBeGreaterThan(0.5);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Caixa por linha e “Selecionar todas desta página” no cabeçalho. A linha marcada ganha o fundo do `tonal` da primária e um fio de 3px à esquerda (`--data-table-selected-rail`). A barra de lote fica no tema oposto: escura no claro, clara no escuro.",
      },
    },
  },
});

export const SelecaoUnica = meta.story({
  name: "Seleção única",
  render: () => (
    <div className="p-2">
      <OrdersTable onRowClick={openOrder} selection={{ mode: "single" }} />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    openOrder.mockClear();
    const [first, second, third] = bodyRows(canvasElement);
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
  parameters: {
    docs: {
      description: {
        story:
          "Um radio por linha: marcar outra troca, marcar a mesma desmarca. A linha escolhida ganha contorno da primária e elevação leve; não há barra de lote.",
      },
    },
  },
});

export const SelecaoMultiplaCelular = meta.story({
  name: "Seleção múltipla no celular",
  render: () => (
    <div className="p-2">
      <OrdersTable onRowClick={openOrder} selection={{ bulkActions: orderBulkActions }} />
    </div>
  ),
  globals: { viewport: { value: "celular", isRotated: false } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [first, second] = bodyRows(canvasElement);

    await userEvent.click(canvas.getAllByRole("checkbox", { name: "Selecionar Ana Souza" })[0]);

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
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 672px de contêiner, o cartão marcado tem a borda esquerda de 3px na primária e o fundo tingido; o cartão inteiro marca pelo toque quando já há um marcado.",
      },
    },
  },
});

export const Customizado = meta.story({
  render: () => (
    <div className="p-2">
      <OrdersTable
        selection={{ bulkActions: orderBulkActions }}
        // Barra de lote sem cantos, colada à tabela; linhas mais altas para toque e a
        // marcada no fundo de destaque (`accent`) no lugar da primária tingida. No
        // cartão (abaixo de `@2xl`), a mesma troca vai com `@max-2xl:data-selected:`.
        classNames={{
          bulkBar: "rounded-none border-x-0",
          row: "h-14 data-selected:bg-accent dark:data-selected:bg-accent @max-2xl:data-selected:bg-accent @max-2xl:dark:data-selected:bg-accent",
        }}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getAllByRole("checkbox", { name: "Selecionar Ana Souza" })[0]);
    const bar = canvas.getByRole("region", { name: "Ações em lote" });
    await expect(bar).toHaveClass("rounded-none");
    const [first] = bodyRows(canvasElement);
    await expect(first).toHaveClass(
      "h-14",
      "data-selected:bg-accent",
      "@max-2xl:data-selected:bg-accent",
    );
    await expect(first).not.toHaveClass("data-selected:bg-primary/10");
    await expect(first).not.toHaveClass("@max-2xl:data-selected:bg-primary/10");
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes `bulkBar` e `row`: barra sem cantos, linhas mais altas e a linha marcada no fundo `accent`. Na tabela larga, a classe `data-selected:` da instância vence a do kit. No cartão (abaixo de 672px de contêiner, `@2xl`), o kit pinta a marcada com `@max-2xl:data-selected:`, e a instância usa a mesma variante: o merge só troca classes de mesma variante.",
      },
    },
  },
});

/** Cliente escolhido na página de pedido: tabela de seleção única e o "Continuar". */
function CustomerPicker({ onContinue }: { onContinue: (id: string) => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [state, setState] = useState({ page: 1, pageSize: 10, filters: {} });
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
          mode="client"
          rows={customers}
          columns={customerColumns}
          getRowId={(row) => row.id}
          query={{ status: "success", error: null, isFetching: false, refetch: fn() }}
          empty={{ title: "Nenhum cliente ainda" }}
          state={state}
          onStateChange={setState}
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
    const radio = (name: string) => canvas.getAllByRole("radio", { name: `Selecionar ${name}` })[0];
    await expect(next).toBeDisabled();

    await userEvent.click(radio("Ana Souza"));
    await expect(next).toBeEnabled();

    // Sem `onRowClick`, clicar na célula escolhe: trocar de cliente move a escolha.
    await userEvent.click(canvas.getAllByText("Carla Dias")[0]);
    await expect(radio("Ana Souza")).not.toBeChecked();
    await expect(radio("Carla Dias")).toBeChecked();
    await userEvent.click(next);
    await expect(continueWith).toHaveBeenCalledWith("customer_3");

    // Marcar o mesmo cliente de novo desmarca, e o botão desabilita.
    await userEvent.click(radio("Carla Dias"));
    await expect(next).toBeDisabled();
  },
  parameters: {
    docs: {
      description: {
        story:
          'Seleção única (`mode: "single"`) controlada pela página: um radio por linha e o “Continuar” só habilita com um cliente escolhido; não há barra de lote. Abaixo de 672px de contêiner (`@2xl`) cada cliente vira cartão, e o radio fica no cartão.',
      },
    },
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
    const pick = (index: number) =>
      userEvent.click(canvas.getAllByRole("checkbox", { name: /^Selecionar (?!todas)/ })[index]);

    await pick(0);
    await pick(1);
    await userEvent.click(canvas.getByRole("button", { name: "Página 2" }));
    await pick(0);

    // Duas da página 1 e uma da 2: a contagem soma as páginas.
    const bar = canvas.getByRole("region", { name: "Ações em lote" });
    await expect(bar).toHaveTextContent("3 selecionadas");
    await expect(within(bar).getByRole("button", { name: "Faturar" })).toBeInTheDocument();

    // Ordenar mantém as três.
    await userEvent.click(canvas.getByRole("button", { name: "Cliente" }));
    await expect(canvas.getByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "3 selecionadas",
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Seleção múltipla com “Faturar” e “Cancelar” (destrutiva, em “Mais ações” quando não cabe). Marque linhas em páginas diferentes e ordene: os marcados ficam, e a barra soma todos. A barra é uma ilha do tema oposto, para contrastar com a página (escura no tema claro, clara no escuro). Abaixo de 672px de contêiner (`@2xl`) as linhas viram cartões e a seleção segue igual.",
      },
    },
  },
});

const selectedOnServer = fn();

export const ServidorFiltroLimpaASelecao = meta.story({
  name: "Servidor: filtro limpa a seleção",
  render: () => <ServerOrdersTable onSelectedChange={selectedOnServer} />,
  play: async ({ canvas, userEvent }) => {
    selectedOnServer.mockClear();
    const pick = (index: number) =>
      userEvent.click(canvas.getAllByRole("checkbox", { name: /^Selecionar (?!todas)/ })[index]);

    await pick(0);
    await userEvent.click(canvas.getByRole("button", { name: "Página 2" }));
    await pick(0);
    await expect(canvas.getByRole("region", { name: "Ações em lote" })).toHaveTextContent(
      "2 selecionadas",
    );

    // O servidor só conhece a página: trocar o filtro esvazia a seleção.
    await userEvent.type(canvas.getByRole("textbox", { name: "Cliente" }), "Ana");
    await waitFor(() =>
      expect(canvas.queryByRole("region", { name: "Ações em lote" })).not.toBeInTheDocument(),
    );
    await expect(selectedOnServer).toHaveBeenLastCalledWith([]);
  },
  parameters: {
    docs: {
      description: {
        story:
          "No modo `server` a tabela não sabe quais linhas das outras páginas passam no filtro. Por isso a seleção sobrevive às páginas, mas se esvazia quando o filtro muda (e `onSelectedChange` recebe `[]`). No modo `client` ela só poda o que não casa. Abaixo de 672px de contêiner (`@2xl`) a tabela vira cartões; a regra é a mesma.",
      },
    },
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
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 768px de tela (`md`, o `collapse` padrão), a busca por pedido fica na barra (`inline`) e Situação, Cliente e Período vão para o painel do botão “Filtros”, um bottom sheet. Nada vale até “Aplicar”; o botão passa a contar os filtros aplicados.",
      },
    },
  },
});
