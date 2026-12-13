import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";

import { List } from "@geminexus/reactify/components/data/list/list";
import {
  AZ_INDEX_LABELS,
  ScrollIndex,
  indexPosition,
  type ScrollIndexSection,
} from "@geminexus/reactify/components/data/scroll-index/scroll-index";
import preview from "../../.storybook/preview";

interface Customer {
  id: string;
  name: string;
}

const firstNames = [
  "Ana",
  "Bruno",
  "Carla",
  "Diego",
  "Elisa",
  "Fábio",
  "Gabriela",
  "Heitor",
  "Iara",
  "João",
  "Larissa",
  "Marcos",
  "Natália",
  "Otávio",
  "Paula",
  "Rafael",
  "Sofia",
  "Tiago",
  "Vitória",
];
const lastNames = ["Ribeiro", "Souza", "Alves", "Martins", "Nogueira", "Takeda"];

// Clientes em ordem de nome, seis por letra, sem K, Q, U, W, X, Y e Z.
const customers: Customer[] = firstNames.flatMap((first) =>
  lastNames.map((last) => ({ id: `${first}-${last}`, name: `${first} ${last}` })),
);

// A seção de cada letra: a posição do primeiro cliente dela.
const sections: ScrollIndexSection[] = customers.reduce<ScrollIndexSection[]>(
  (acc, customer, offset) => {
    const label = customer.name[0].normalize("NFD")[0];
    return acc.at(-1)?.label === label ? acc : [...acc, { label, offset }];
  },
  [],
);

const meta = preview.meta({
  title: "Dados/ScrollIndex",
  component: ScrollIndex,
  args: { sections, labels: AZ_INDEX_LABELS, onJump: fn(), children: null },
  argTypes: {
    sections: { control: "object", description: "Onde cada seção começa (rótulo e posição)." },
    labels: { control: "object", description: "Os rótulos da faixa, inclusive os sem itens." },
    layout: {
      control: "inline-radio",
      options: ["column", "strip"],
      description: "A forma da faixa: coluna clicável ou faixa de arrastar.",
      table: { defaultValue: { summary: '{ mobile: "strip" }' } },
    },
    inset: { control: "number", description: "A faixa fixa no topo, em px." },
    hideDelay: { control: "number", table: { defaultValue: { summary: "600" } } },
    dragDelay: { control: "number", table: { defaultValue: { summary: "140" } } },
    onJump: { action: "onJump", description: "O salto: a seção e a posição do primeiro item." },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Índice de rolagem rápida (A–Z) ao lado de uma lista longa: coluna no mouse, faixa de arrastar no toque.",
      },
    },
  },
  render: (args) => <IndexedCustomers {...args} />,
});

/** Os clientes num painel com rolagem, com o índice ao lado. */
function IndexedCustomers(args: Partial<Parameters<typeof ScrollIndex>[0]>) {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setPanel}
      data-testid="painel"
      className="h-96 overflow-auto rounded-md border border-border p-2"
    >
      <ScrollIndex sections={sections} {...args} scrollRoot={panel} inset={0}>
        <List
          label="Clientes"
          animate={false}
          items={customers}
          render={(customer) => ({ id: customer.id, title: customer.name })}
          itemProps={(_, { index }) => indexPosition(index)}
        />
      </ScrollIndex>
    </div>
  );
}

export const Playground = meta.story();

export const SaltoNaColuna = meta.story({
  name: "Salto na coluna",
  args: { layout: "column" },
  parameters: {
    docs: {
      description: { story: "O clique numa letra leva o primeiro item dela ao topo do painel." },
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    const panel = canvas.getByTestId("painel");
    await userEvent.click(canvas.getByRole("button", { name: "M" }));
    await expect(args.onJump).toHaveBeenCalledWith(
      "M",
      sections.find((s) => s.label === "M")?.offset,
    );
    const first = canvas.getByText("Marcos Ribeiro");
    await waitFor(() =>
      expect(
        Math.abs(first.getBoundingClientRect().top - panel.getBoundingClientRect().top),
      ).toBeLessThan(16),
    );
    // A letra sem itens fica apagada e não salta.
    await expect(canvas.getByRole("button", { name: "K" })).toBeDisabled();
    // A coluna fica ao lado da lista, sem cobrir o texto.
    const rail = canvas.getByRole("navigation", { name: "Índice" });
    const list = canvas.getByRole("list", { name: "Clientes" });
    await expect(rail.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      list.getBoundingClientRect().right,
    );
  },
});

export const FaixaNoCelular = meta.story({
  name: "Faixa no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "No celular, a faixa presa à borda direita, de segurar e arrastar; o chip diz a letra.",
      },
    },
  },
  play: async ({ canvas }) => {
    const rail = canvas.getByRole("navigation", { name: "Índice", hidden: true });
    // A forma por breakpoint se resolve por JS, depois da primeira pintura.
    await waitFor(() => expect(rail).toHaveAttribute("data-layout", "strip"));
    // A faixa cabe na tela, presa à borda direita.
    const box = rail.getBoundingClientRect();
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    await expect(box.right).toBeGreaterThan(window.innerWidth - 8);
  },
});

export const Customizado = meta.story({
  args: {
    layout: "column",
    classNames: {
      item: "data-active:bg-success data-active:text-success-foreground",
      chip: "bg-primary text-primary-foreground",
    },
  },
});
