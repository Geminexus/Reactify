import { expect } from "storybook/test";

import { CountUp } from "@geminexus/reactify/components/content/count-up/count-up";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/CountUp",
  component: CountUp,
  args: { value: 12480, from: 0, format: "integer", animate: true },
  argTypes: {
    value: { control: "number", description: "O número de chegada." },
    from: {
      control: "number",
      description: "De onde a contagem parte.",
      table: { defaultValue: { summary: "0" } },
    },
    format: {
      control: "inline-radio",
      options: ["integer", "decimal", "percent", "currency", "compact"],
      description: "O formato do número.",
      table: { defaultValue: { summary: "integer" } },
    },
    fractionDigits: { control: "number", description: "As casas do `decimal` e do `percent`." },
    currency: { control: "text", description: "A moeda (ISO 4217) do formato `currency`." },
    prefix: { control: "text", description: "O que vem antes do número." },
    suffix: { control: "text", description: "O que vem depois do número." },
    duration: {
      control: "number",
      description: "Quanto a contagem leva, em ms.",
      table: { defaultValue: { summary: "400" } },
    },
    animate: {
      control: "boolean",
      description: "`false` mostra o valor pronto.",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: { component: "O número que conta até o valor quando entra na tela." },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <p className="m-0 text-display font-semibold text-foreground">
      <CountUp {...args} />
    </p>
  ),
  play: async ({ canvas }) => {
    // O valor final está no texto desde o início; a contagem termina nele.
    await expect(await canvas.findByText("12.480")).toBeVisible();
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: { description: { story: "Os formatos, com prefixo e sufixo, sem contar." } },
  },
  render: () => (
    <div className="flex flex-col gap-2 text-title text-foreground">
      <CountUp value={48213} animate={false} />
      <CountUp value={48213} format="compact" animate={false} />
      <CountUp value={7349.9} format="currency" animate={false} />
      <CountUp value={0.875} format="percent" animate={false} />
      <CountUp value={36} prefix="+" suffix=" novos clientes" animate={false} />
    </div>
  ),
});

export const Customizado = meta.story({
  args: {
    prefix: "+",
    suffix: " pedidos",
    animate: false,
    classNames: { value: "text-primary", suffix: "text-muted-foreground font-normal" },
  },
  parameters: {
    docs: {
      description: { story: "`classNames` troca o número (`value`) e o sufixo (`suffix`)." },
    },
  },
  render: (args) => (
    <p className="m-0 text-heading font-semibold text-foreground">
      <CountUp {...args} />
    </p>
  ),
});
