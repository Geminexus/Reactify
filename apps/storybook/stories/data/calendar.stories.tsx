import { expect, fn, userEvent, within } from "storybook/test";

import { Calendar } from "@geminexus/reactify/components/data/calendar/calendar";
import preview from "../../.storybook/preview";

// A data fixa das stories: nenhuma depende do relógio.
const today = new Date(2026, 11, 15);
const deliveries = new Map([
  [3, 1],
  [9, 1],
  [15, 3],
  [18, 2],
  [22, 1],
]);

const meta = preview.meta({
  title: "Dados/Calendar",
  component: Calendar,
  args: {
    label: "Data da entrega",
    selection: "single",
    size: "md",
    fullWidth: false,
    numberOfMonths: 1,
    showOutsideDays: true,
    loading: false,
    readonly: false,
    disabled: false,
    today,
    defaultMonth: today,
    onValueChange: fn(),
    onValuesChange: fn(),
    onRangeChange: fn(),
    onMonthChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "O nome do calendário para o leitor de tela." },
    selection: {
      control: "inline-radio",
      options: ["single", "multiple", "range", "none"],
      description: "O modo de seleção; cada um tem o próprio par de props.",
      table: { defaultValue: { summary: "single" } },
    },
    size: {
      control: "inline-radio",
      options: ["md", "lg"],
      description: "O tamanho da célula; o `lg` mostra a contagem da marca.",
      table: { defaultValue: { summary: "md" } },
    },
    fullWidth: {
      control: "boolean",
      description: "A grade ocupa a largura do contêiner.",
      table: { defaultValue: { summary: "false" } },
    },
    numberOfMonths: {
      control: { type: "number", min: 1, max: 3 },
      description: "Quantos meses mostrar; lado a lado quando cabem.",
      table: { defaultValue: { summary: "1" } },
    },
    showOutsideDays: {
      control: "boolean",
      description: "Mostra os dias dos meses vizinhos.",
      table: { defaultValue: { summary: "true" } },
    },
    loading: { control: "boolean", description: "As marcas do mês estão chegando." },
    readonly: { control: "boolean", description: "Mostra a seleção sem deixar mudar." },
    disabled: { control: "boolean", description: "Desabilita os dias e a navegação." },
    required: { control: "boolean", description: "No `single`, o dia escolhido não desmarca." },
    value: { control: false, description: "O dia escolhido no `single` (controlado)." },
    defaultValue: { control: false, description: "O dia escolhido no início, no `single`." },
    values: { control: false, description: "Os dias escolhidos no `multiple` (controlado)." },
    defaultValues: { control: false, description: "Os dias escolhidos no início, no `multiple`." },
    range: { control: false, description: "O intervalo escolhido no `range` (controlado)." },
    defaultRange: { control: false, description: "O intervalo escolhido no início, no `range`." },
    min: { control: false, description: "O primeiro dia que pode ser escolhido." },
    max: { control: false, description: "O último dia que pode ser escolhido." },
    isDateDisabled: { control: false, description: "Dias indisponíveis, com o motivo em texto." },
    month: { control: false, description: "O mês à vista (controlado)." },
    defaultMonth: { control: false, description: "O mês em que abre." },
    getDayMarker: { control: false, description: "A marca de um dia que tem algo." },
    renderDay: { control: false, description: "O conteúdo da célula no lugar do número." },
    today: { control: false, description: "O dia que conta como hoje." },
    weekStartsOn: { control: false, description: "O dia em que a semana começa." },
    onValueChange: { description: "Chamado com o dia escolhido no `single`." },
    onValuesChange: { description: "Chamado com os dias escolhidos no `multiple`." },
    onRangeChange: { description: "Chamado com o intervalo fechado." },
    onMonthChange: { description: "Chamado quando o mês à vista muda." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "O calendário solto na página: escolher um dia, vários ou um intervalo, e a agenda do mês com a marca dos dias que têm algo.",
      },
    },
  },
});

export const Playground = meta.story({});

export const Intervalo = meta.story({
  args: { selection: "range", numberOfMonths: 2, label: "Período do relatório" },
  parameters: {
    docs: {
      description: {
        story: "O primeiro clique marca uma ponta e o segundo fecha o intervalo, em ordem.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /\b18 de dezembro/ }));
    await expect(args.onRangeChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: /\b10 de dezembro/ }));
    await expect(args.onRangeChange).toHaveBeenCalledWith({
      from: new Date(2026, 11, 10),
      to: new Date(2026, 11, 18),
    });
  },
});

export const Agenda = meta.story({
  args: {
    label: "Entregas do mês",
    size: "lg",
    defaultValue: today,
    isDateDisabled: (date: Date) => (date.getDay() === 0 ? "Sem entrega aos domingos" : false),
    getDayMarker: (date: Date) => {
      const count = date.getMonth() === 11 ? deliveries.get(date.getDate()) : undefined;
      return count === undefined
        ? undefined
        : {
            count,
            color: count > 2 ? "warning" : "primary",
            label: count === 1 ? "1 entrega" : `${count} entregas`,
          };
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "As marcas dos dias que têm algo, com a contagem no `lg`, e os domingos indisponíveis.",
      },
    },
  },
});

export const Carregando = meta.story({
  args: { label: "Entregas do mês", size: "lg", loading: true, selection: "none" },
});

export const Customizado = meta.story({
  args: {
    defaultValue: new Date(2026, 11, 18),
    getDayMarker: (date: Date) =>
      date.getMonth() === 11 && deliveries.has(date.getDate()) ? { label: "entregas" } : undefined,
    classNames: {
      grid: "rounded-xl border border-border",
      marker: "size-1.5",
    },
  },
});

export const Celular = meta.story({
  args: { fullWidth: true, selection: "range", numberOfMonths: 2 },
  globals: { viewport: { value: "celular", isRotated: false } },
});
