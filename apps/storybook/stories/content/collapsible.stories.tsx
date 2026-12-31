import { expect, waitFor } from "storybook/test";

import { Collapsible } from "@geminexus/reactify/components/content/collapsible/collapsible";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/Collapsible",
  component: Collapsible,
  args: {
    trigger: "Observações do pedido",
    children: "Entregar na portaria, das 9h às 18h. Ligar para Marina antes de descarregar.",
  },
  argTypes: {
    trigger: { control: "text", description: "O texto do botão que abre e fecha." },
    children: { control: "text", description: "O conteúdo do trecho." },
    open: { control: "boolean", description: "Aberto, controlado." },
    defaultOpen: {
      control: "boolean",
      description: "Aberto de início.",
      table: { defaultValue: { summary: "false" } },
    },
    onOpenChange: { action: "onOpenChange" },
    disabled: { control: "boolean", description: "Não abre nem fecha." },
    block: {
      control: "boolean",
      description: "O botão ocupa a largura toda, com a seta no fim.",
      table: { defaultValue: { summary: "false" } },
    },
    chevron: {
      control: "boolean",
      description: "A seta que gira ao abrir.",
      table: { defaultValue: { summary: "true" } },
    },
    keepMounted: {
      control: "boolean",
      description: "Mantém o conteúdo no DOM enquanto fechado.",
      table: { defaultValue: { summary: "false" } },
    },
    panelId: { control: "text", description: "O id do trecho, para um botão de fora." },
  },
  parameters: {
    docs: {
      description: {
        component: "Um trecho que abre e fecha no lugar, com a altura animada.",
      },
    },
  },
  render: (args) => (
    <div className="w-80 max-w-full">
      <Collapsible {...args} />
    </div>
  ),
});

export const Playground = meta.story({});

export const PeloTeclado = meta.story({
  name: "Pelo teclado",
  parameters: {
    docs: { description: { story: "Tab leva ao botão; Enter abre e espaço fecha." } },
  },
  // Integração no navegador: foco, teclado e o trecho de fato à vista.
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Observações do pedido" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const content = await canvas.findByText(/Entregar na portaria/);
    await expect(content).toBeVisible();
    await userEvent.keyboard(" ");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(canvas.queryByText(/Entregar na portaria/)).toBeNull());
  },
});

export const EmBloco = meta.story({
  name: "Em bloco, aberto",
  args: { block: true, defaultOpen: true },
});

export const Desabilitado = meta.story({ args: { disabled: true } });

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { block: true, defaultOpen: true },
});

export const Customizado = meta.story({
  args: {
    defaultOpen: true,
    classNames: {
      label: "font-semibold",
      content: "rounded-md bg-muted p-3 text-muted-foreground",
    },
  },
});
