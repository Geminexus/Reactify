import { DownloadIcon, InfoIcon } from "lucide-react";

import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Tooltip } from "@geminexus/reactify/components/overlay/tooltip/tooltip";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlay/Tooltip",
  component: Tooltip,
  args: { content: "Baixar a nota fiscal do pedido", side: "top", children: <span /> },
  argTypes: {
    content: { control: "text", description: "Texto curto da dica." },
    side: {
      control: "inline-radio",
      options: ["top", "right", "bottom", "left"],
      table: { defaultValue: { summary: "top" } },
      description: "Lado preferido; inverte se faltar espaço.",
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      table: { defaultValue: { summary: "center" } },
      description: "Alinhamento do balão no lado escolhido.",
    },
    delay: {
      control: { type: "number", min: 0, step: 100 },
      table: { defaultValue: { summary: "300" } },
      description: "Atraso de abertura em ms (comportamento, não animação).",
    },
    openOnClick: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Abre também no clique e no toque, onde não há hover.",
    },
    disabled: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Desliga a dica sem tirar o elemento da árvore.",
    },
    open: { control: false, description: "Estado controlado opcional." },
    defaultOpen: {
      control: false,
      table: { defaultValue: { summary: "false" } },
      description: "Estado inicial sem `open` (lido só na montagem).",
    },
    onOpenChange: { action: "onOpenChange" },
    className: {
      control: "text",
      description: "Classes extras no balão (cor e estilo, com tokens).",
    },
    classNames: { control: "object", description: "Classes da seta: `arrow`." },
    children: { control: false, description: "O elemento interativo que ancora a dica." },
  },
  parameters: {
    docs: {
      description: {
        component: "Dica curta ao passar o mouse ou focar com o teclado.",
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <div className="p-12">
      <Tooltip {...args}>
        <Button variant="text" color="neutral" size="icon" aria-label="Baixar nota fiscal">
          <DownloadIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  ),
});

export const TextoLongo = meta.story({
  name: "Textos longos",
  render: (args) => (
    <div className="p-12">
      <Tooltip
        {...args}
        content="Este pedido não tem nota fiscal porque o faturamento foi cancelado antes da emissão. Fature de novo para gerar uma nota."
      >
        <Button variant="outlined" color="neutral">
          Baixar nota fiscal
        </Button>
      </Tooltip>
    </div>
  ),
});

const freeShipping = "Frete grátis em pedidos acima do mínimo da loja.";

export const NoToque = meta.story({
  name: "No toque",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Com `openOnClick`, o toque abre a dica e o toque fora fecha.",
      },
    },
  },
  render: () => (
    <div className="p-12">
      <Tooltip content={freeShipping} openOnClick>
        <Button variant="text" color="neutral" size="icon" aria-label="Sobre o frete grátis">
          <InfoIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Sobre o frete grátis" });
    await userEvent.click(trigger);
    await waitFor(() => expect(page.getByText(freeShipping)).toBeVisible());
    // O toque fora fecha.
    await userEvent.click(canvasElement.ownerDocument.body);
    await waitFor(() => expect(page.queryByText(freeShipping)).not.toBeInTheDocument());
    // Reabre, para a vitrine mostrar a dica.
    await userEvent.click(trigger);
    await waitFor(() => expect(page.getByText(freeShipping)).toBeVisible());
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "Cor do balão no `className` e da seta em `classNames.arrow`, com tokens.",
      },
    },
  },
  render: () => (
    <div className="flex gap-6 p-12">
      <Tooltip
        content="Reenviar a fatura ao cliente"
        open
        className="bg-primary text-primary-foreground"
        classNames={{ arrow: "bg-primary fill-primary" }}
      >
        <Button variant="outlined" color="neutral">
          Reenviar
        </Button>
      </Tooltip>
      <Tooltip
        content="Excluir o pedido sem volta"
        side="bottom"
        open
        className="bg-destructive text-destructive-foreground"
        classNames={{ arrow: "bg-destructive fill-destructive" }}
      >
        <Button variant="outlined" color="destructive">
          Excluir pedido
        </Button>
      </Tooltip>
    </div>
  ),
  // Os dois balões ficam abertos (controlados: no grupo do `KitProvider` só
  // uma dica abre por vez) para a vitrine mostrar as cores e o axe medir o
  // contraste delas no tema claro (o escuro fica no `contrast.test.ts` dos
  // tokens).
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await waitFor(() => expect(page.getByText("Excluir o pedido sem volta")).toBeVisible());
    await waitFor(() => expect(page.getByText("Reenviar a fatura ao cliente")).toBeVisible());
  },
});
