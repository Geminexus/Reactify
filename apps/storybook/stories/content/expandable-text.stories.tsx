import { expect } from "storybook/test";

import { ExpandableText } from "@geminexus/reactify/components/content/expandable-text/expandable-text";
import preview from "../../.storybook/preview";

const longText =
  "A Papelaria Modelo atende escolas e escritórios desde 1998. Começou com uma loja no centro e hoje entrega em toda a região metropolitana, com estoque próprio de cadernos, agendas, papéis especiais e material de escritório. O time de atendimento monta listas de material por série, cuida das trocas e acompanha cada pedido até a entrega. Em dezembro, abre aos domingos para as compras de fim de ano.";

const meta = preview.meta({
  title: "Conteúdo/ExpandableText",
  component: ExpandableText,
  args: { lines: 3, children: longText },
  argTypes: {
    lines: {
      control: "number",
      description: "Linhas recolhido.",
      table: { defaultValue: { summary: "3" } },
    },
    expanded: { control: "boolean", description: "Aberto, controlado." },
    defaultExpanded: { control: "boolean", description: "Aberto de início." },
    onExpandedChange: { action: "onExpandedChange" },
    moreLabel: { control: "text", description: "Rótulo recolhido. Padrão: messages.readMore." },
    lessLabel: { control: "text", description: "Rótulo aberto. Padrão: messages.readLess." },
    children: { control: "text", description: "O texto." },
  },
  parameters: {
    docs: {
      description: {
        component: "Texto longo recolhido em algumas linhas, com Ler mais para abrir ali mesmo.",
      },
    },
  },
  render: (args) => (
    <div className="max-w-md">
      <ExpandableText {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent }) => {
    const text = canvas.getByText(/Papelaria Modelo/);
    const collapsed = text.getBoundingClientRect().height;
    const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
    // Recolhido: três linhas.
    await expect(Math.round(collapsed / lineHeight)).toBe(3);
    await userEvent.click(canvas.getByRole("button", { name: "Ler mais" }));
    await expect(text.getBoundingClientRect().height).toBeGreaterThan(collapsed);
    await userEvent.click(canvas.getByRole("button", { name: "Ler menos" }));
    await expect(text.getBoundingClientRect().height).toBe(collapsed);
  },
});

export const TextoCurto = meta.story({
  name: "Texto curto",
  args: { children: "Entrega em até dois dias úteis." },
  parameters: { docs: { description: { story: "Sem corte, sem botão." } } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { lines: 4 },
});

export const Customizado = meta.story({
  args: { classNames: { content: "text-muted-foreground", toggle: "font-semibold" } },
});
