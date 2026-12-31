import { expect } from "storybook/test";

import { Meter } from "@geminexus/reactify/components/feedback/meter/meter";
import preview from "../../.storybook/preview";

const thresholds = [
  { from: 0, color: "success" },
  { from: 70, color: "warning" },
  { from: 90, color: "danger" },
] as const;

const meta = preview.meta({
  title: "Feedback/Meter",
  component: Meter,
  args: {
    label: "Armazenamento usado",
    value: 72,
    min: 0,
    max: 100,
    type: "linear",
    size: "md",
    color: "primary",
    showValue: true,
    hideLabel: false,
    className: "w-72",
  },
  argTypes: {
    label: { control: "text", description: "O que é medido; o nome acessível." },
    value: { control: { type: "range", min: 0, max: 100 }, description: "A medida." },
    min: { control: "number", description: "O começo da escala." },
    max: { control: "number", description: "O fim da escala." },
    type: {
      control: "inline-radio",
      options: ["linear", "gauge"],
      description: "Barra ou arco.",
      table: { defaultValue: { summary: "linear" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "O tamanho; aceita número em px.",
      table: { defaultValue: { summary: "md" } },
    },
    color: {
      control: "inline-radio",
      options: ["primary", "progress", "success", "warning", "danger"],
      description: "A cor do traço sem faixas.",
      table: { defaultValue: { summary: "primary" } },
    },
    thresholds: { control: "object", description: "As faixas: `from` e `color`." },
    showValue: { control: "boolean", description: "Mostra o texto do valor." },
    hideLabel: { control: "boolean", description: "Rótulo só para leitor de tela." },
    formatValue: { control: false, description: "O texto do valor." },
    children: { control: false, description: "No arco, o conteúdo do centro." },
  },
  parameters: {
    docs: {
      description: { component: "O medidor de uma escala conhecida, em barra ou em arco." },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    const meter = canvas.getByRole("meter", { name: "Armazenamento usado" });
    await expect(meter).toHaveAttribute("aria-valuetext", "72%");
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: { description: { story: "As faixas nas três cores, na barra e no arco." } },
  },
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="flex w-72 flex-col gap-5">
        <Meter label="Fotos dos produtos" value={42} thresholds={thresholds} />
        <Meter label="Notas fiscais" value={78} thresholds={thresholds} />
        <Meter label="Backups" value={94} thresholds={thresholds} />
        <Meter label="Lixeira" value={0} thresholds={thresholds} />
      </div>
      <div className="flex flex-wrap items-end gap-6">
        <Meter type="gauge" size="sm" label="Fotos" value={42} thresholds={thresholds} />
        <Meter type="gauge" label="Notas fiscais" value={78} thresholds={thresholds} />
        <Meter type="gauge" size="lg" label="Backups" value={94} thresholds={thresholds} />
      </div>
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no trilho, no traço e no texto do valor." } },
  },
  args: {
    classNames: {
      track: "bg-muted",
      indicator: "rounded-none",
      value: "font-semibold text-foreground",
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    label: "Armazenamento usado pelas fotos dos produtos do catálogo de verão",
    className: "w-full",
    formatValue: (value: number, max: number) => `${value} de ${max} GB`,
  },
});
