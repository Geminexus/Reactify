import {
  ArchiveIcon,
  CheckIcon,
  CopyIcon,
  FileSpreadsheetIcon,
  HistoryIcon,
  PrinterIcon,
} from "lucide-react";
import { expect, fn, within } from "storybook/test";

import { ActionBar } from "@geminexus/reactify/components/actions/action-bar/action-bar";
import type { ActionConfig } from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Ações/ActionBar/Exemplos",
  component: ActionBar,
  parameters: {
    layout: "padded",
    docs: {
      subtitle:
        "A ActionBar com início e muitas ações: o que desce de linha e o que corta. As props estão em Ações/ActionBar.",
    },
  },
});

const manyActions: ActionConfig[] = [
  { id: "export", label: "Exportar CSV", icon: <FileSpreadsheetIcon />, onSelect: fn() },
  { id: "print", label: "Imprimir etiquetas", icon: <PrinterIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar pedidos", icon: <CopyIcon />, onSelect: fn() },
  { id: "archive", label: "Arquivar pedidos", icon: <ArchiveIcon />, onSelect: fn() },
  { id: "history", label: "Ver histórico de entregas", icon: <HistoryIcon />, onSelect: fn() },
];

const invoiceOrders: ActionConfig = {
  id: "invoice",
  label: "Faturar pedidos",
  icon: <CheckIcon />,
  onSelect: fn(),
};

/** Padrões estáveis (constante de módulo), como o `KitDefaults` pede. */
const smallButtons: KitDefaults = { Button: { size: "sm" } };

/** O início continua à vista (largura útil) e nenhum botão passa por cima dele. */
async function expectStartVisible(canvasElement: HTMLElement) {
  const start = canvasElement.querySelector('[data-slot="action-bar-start"]');
  await expect(start).not.toBeNull();
  const box = (start as HTMLElement).getBoundingClientRect();
  await expect(box.width).toBeGreaterThanOrEqual(64);
  for (const button of within(canvasElement).getAllByRole("button")) {
    const other = button.getBoundingClientRect();
    const apart =
      other.left >= box.right ||
      other.right <= box.left ||
      other.top >= box.bottom ||
      other.bottom <= box.top;
    await expect(apart).toBe(true);
  }
}

export const MuitasAcoesNoCelular = meta.story({
  name: "Muitas ações no celular, sem recolher",
  globals: { viewport: { value: "celular", isRotated: false } },
  // A largura do celular também no modo Docs, onde o viewport não vale.
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          "Com `overflowBelow={false}`, as ações que não cabem descem para a linha de baixo; o início fica na primeira linha, inteiro ou cortado com o texto em tooltip, nunca some.",
      },
    },
  },
  args: {
    variant: "bar",
    children: "3 selecionados",
    overflowBelow: false,
    primaryAction: invoiceOrders,
    actions: manyActions,
  },
  play: async ({ canvasElement }) => expectStartVisible(canvasElement),
});

export const AcoesMaioresQueABarra = meta.story({
  name: "Ações maiores que a barra",
  decorators: [
    (Story) => (
      <div className="w-[820px] max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          "Sobra espaço para não recolher (padrão 360), mas as ações à vista passam da barra: elas descem juntas para a linha de baixo, alinhadas ao fim, e o início fica inteiro na primeira.",
      },
    },
  },
  args: {
    variant: "bar",
    children: "12 pedidos selecionados",
    primaryAction: invoiceOrders,
    actions: manyActions,
  },
  play: async ({ canvasElement }) => {
    // Sobra bem mais que 360px: as ações ficam à vista, sem "Mais ações".
    await expect(
      within(canvasElement).getByRole("button", { name: "Exportar CSV" }),
    ).toBeInTheDocument();
    await expectStartVisible(canvasElement);
  },
});

export const BotoesPequenosPelosPadroes = meta.story({
  name: "Botões pequenos pelos padrões",
  decorators: [
    (Story) => (
      <KitDefaults value={smallButtons}>
        <Story />
      </KitDefaults>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'Com `Button: { size: "sm" }` no `KitDefaults`, o início acompanha a altura dos botões e a barra não cresce. O espaço entre as peças do início vem de `classNames.start` (aqui, `gap-4`).',
      },
    },
  },
  args: {
    variant: "bar",
    classNames: { start: "gap-4" },
    children: (
      <>
        <span>3 selecionados</span>
        <span className="text-muted-foreground">de 12 pedidos</span>
      </>
    ),
    primaryAction: invoiceOrders,
    actions: manyActions.slice(0, 2),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const start = canvasElement.querySelector('[data-slot="action-bar-start"]') as HTMLElement;
    const button = canvas.getByRole("button", { name: "Faturar pedidos" });
    // O `gap` da parte `start` chega às peças de dentro.
    const first = canvas.getByText("3 selecionados").getBoundingClientRect();
    const second = canvas.getByText("de 12 pedidos").getBoundingClientRect();
    await expect(Math.round(second.left - first.right)).toBe(16);
    // O início nunca é mais alto que os botões.
    await expect(start.getBoundingClientRect().height).toBeLessThanOrEqual(
      button.getBoundingClientRect().height,
    );
  },
});
