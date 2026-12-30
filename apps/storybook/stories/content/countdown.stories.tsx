import { expect } from "storybook/test";

import { Countdown } from "@geminexus/reactify/components/content/countdown/countdown";
import preview from "../../.storybook/preview";

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

// Instante fixo: a story desenha sempre o mesmo, sem depender do relógio.
const now = new Date(2026, 2, 9, 12, 0).getTime();
const to = now + 2 * day + 7 * hour + 42 * minute + 18_000;

const meta = preview.meta({
  title: "Conteúdo/Countdown",
  component: Countdown,
  args: { to, now, layout: "boxes", size: "md", variant: "tonal", color: "neutral" },
  argTypes: {
    to: { control: "date", description: "A data em que a contagem termina." },
    now: { control: false, description: "O instante de comparação, fixo (teste e story)." },
    units: {
      control: "object",
      description: "As unidades à vista; a maior absorve o resto.",
    },
    layout: {
      control: "inline-radio",
      options: ["boxes", "inline"],
      description: "Caixas ou uma linha de texto.",
      table: { defaultValue: { summary: "boxes" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "O tamanho das caixas.",
      table: { defaultValue: { summary: "md" } },
    },
    variant: {
      control: "inline-radio",
      options: ["tonal", "flat", "outlined", "plain"],
      description: "A superfície das caixas.",
      table: { defaultValue: { summary: "tonal" } },
    },
    color: {
      control: "inline-radio",
      options: ["neutral", "primary", "success", "warning", "danger"],
      description: "Um tom do kit ou uma cor CSS.",
      table: { defaultValue: { summary: "neutral" } },
    },
    length: {
      control: "inline-radio",
      options: ["long", "short", "narrow"],
      description: "O nome das unidades: por extenso, abreviado ou mínimo.",
    },
    completed: { control: "text", description: "O que aparece quando a contagem chega a zero." },
    announce: {
      control: "boolean",
      description: "Avisa o leitor de tela nos marcos e no fim.",
      table: { defaultValue: { summary: "true" } },
    },
    onComplete: { action: "onComplete" },
  },
  parameters: {
    docs: {
      description: { component: "Contagem regressiva até uma data, em caixas ou em linha." },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    // O leitor de tela lê o texto calmo, não os números das caixas.
    await expect(canvas.getByRole("timer")).toHaveTextContent("Faltam 2 dias e 7 horas");
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: { description: { story: "As superfícies, os tamanhos, os tons e a forma em linha." } },
  },
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Countdown {...args} size="sm" />
      <Countdown {...args} variant="outlined" />
      <Countdown {...args} variant="flat" color="primary" />
      <Countdown {...args} variant="tonal" color="warning" size="lg" />
      <Countdown {...args} variant="plain" />
      <p className="m-0 text-body">
        O código expira em <Countdown {...args} layout="inline" units={["hours", "minutes"]} />.
      </p>
    </div>
  ),
});

export const Terminada = meta.story({
  args: { to: now - minute, completed: "Promoção encerrada." },
  parameters: {
    docs: { description: { story: "No zero, o `completed` toma o lugar da contagem." } },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("timer")).toHaveTextContent("Promoção encerrada.");
  },
});

export const Customizado = meta.story({
  args: {
    classNames: { unit: "rounded-none border-primary", value: "text-primary" },
    variant: "outlined",
  },
  parameters: {
    docs: { description: { story: "`classNames` troca a caixa (`unit`) e o número (`value`)." } },
  },
});

export const Celular = meta.story({
  args: { size: "lg" },
  globals: { viewport: { value: "celular", isRotated: false } },
});
