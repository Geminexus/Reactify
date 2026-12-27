import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Tour, type TourStep } from "@geminexus/reactify/components/overlay/tour/tour";
import preview from "../../.storybook/preview";

const steps: TourStep[] = [
  {
    title: "Boas-vindas ao painel",
    description: "Em três passos você conhece o que mais vai usar por aqui.",
  },
  {
    target: "#story-busca",
    title: "Ache um pedido",
    description: "Busque pelo código ou pelo nome do cliente.",
  },
  {
    target: "#story-novo-pedido",
    title: "Crie o primeiro pedido",
    description: "O botão fica sempre no topo do painel.",
    placement: "start",
  },
];

// A tela que o passeio mostra: os alvos precisam existir na página.
function Panel() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <p className="m-0 flex-1 text-heading text-foreground">Pedidos de hoje</p>
        <Button id="story-novo-pedido" variant="flat" color="primary">
          Novo pedido
        </Button>
      </div>
      <input
        id="story-busca"
        aria-label="Buscar pedidos"
        placeholder="Código ou cliente"
        className="h-10 rounded-md border border-input bg-background px-3 text-body"
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Sobreposição/Tour",
  component: Tour,
  args: { steps, defaultOpen: true, interactive: false, padding: 6 },
  argTypes: {
    steps: { control: false, description: "Os passos, na ordem." },
    interactive: {
      control: "boolean",
      description: "Deixa clicar e digitar no alvo com o passeio aberto.",
      table: { defaultValue: { summary: "false" } },
    },
    padding: {
      control: "number",
      description: "A folga, em px, entre o alvo e o contorno do destaque.",
      table: { defaultValue: { summary: "6" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "O passeio guiado: cada passo destaca uma parte da tela e a explica num cartão ao lado, com Voltar, Próximo e Pular.",
      },
    },
  },
  render: (args) => (
    <>
      <Panel />
      <Tour {...args} />
    </>
  ),
});

export const Playground = meta.story({
  play: async ({ canvasElement }) => {
    // O passeio vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const first = await body.findByRole("dialog", { name: "Boas-vindas ao painel" });
    await expect(first).toHaveAttribute("data-placement", "center");

    await userEvent.click(within(first).getByRole("button", { name: "Próximo" }));
    const second = await body.findByRole("dialog", { name: "Ache um pedido" });
    await expect(within(second).getByText("2 de 3")).toBeVisible();

    // → avança; no último passo, o botão conclui.
    await userEvent.keyboard("{ArrowRight}");
    const last = await body.findByRole("dialog", { name: "Crie o primeiro pedido" });
    await userEvent.click(within(last).getByRole("button", { name: "Concluir" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

export const Celular = meta.story({
  name: "Celular (folha)",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { defaultStep: 1 },
  // Em tela estreita o cartão vira folha na borda oposta ao alvo.
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const card = await body.findByRole("dialog", { name: "Ache um pedido" });
    await waitFor(() => expect(card).toHaveAttribute("data-placement", "sheet"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

export const Customizado = meta.story({
  name: "Customizado",
  args: {
    defaultStep: 1,
    className: "border-primary",
    classNames: {
      title: "text-primary",
      counter: "font-mono",
      highlight: "ring-state-success-solid",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`className` no cartão e `classNames` em `title`, `counter` e `highlight` (o contorno do alvo).",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const card = await body.findByRole("dialog", { name: "Ache um pedido" });
    await expect(card).toHaveClass("border-primary");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
});
