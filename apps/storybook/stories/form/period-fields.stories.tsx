import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { MonthField } from "@geminexus/reactify/components/form/fields/month-field";
import { WeekField } from "@geminexus/reactify/components/form/fields/week-field";
import { YearField } from "@geminexus/reactify/components/form/fields/year-field";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos/Mês, ano e semana",
  component: MonthField,
  decorators: [
    (Story) => (
      // Largura fixa: o quadro centrado da bancada encolheria o campo ao conteúdo.
      <div className="w-72 max-w-full">
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Competência",
    hint: "O mês da fatura.",
    defaultValue: "2026-12",
    min: "2026-03",
    max: "2027-06",
    clearable: true,
    required: false,
    readonly: false,
    disabled: false,
    loading: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "Rótulo do campo." },
    hint: { control: "text", description: "Texto de apoio sob o campo." },
    defaultValue: { control: "text", description: 'O mês inicial, em `"yyyy-MM"`.' },
    min: { control: "text", description: 'Primeiro mês aceito (`"2026-03"`).' },
    max: { control: "text", description: 'Último mês aceito (`"2027-06"`).' },
    clearable: { control: "boolean", description: "Mostra “Limpar” com valor." },
    required: { control: "boolean", description: "Marca o campo como obrigatório." },
    readonly: { control: "boolean", description: "Só leitura: a grade não abre." },
    disabled: { control: "boolean", description: "Desabilita o campo." },
    loading: { control: "boolean", description: "O traço de carregamento na moldura." },
    onChange: { description: 'Recebe o texto `"yyyy-MM"` e `undefined` ao limpar.' },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Os campos de mês, de ano e de semana: digitação com máscara e grade de escolha, com o valor no formato do ISO 8601.",
      },
    },
  },
});

export const Playground = meta.story({});

export const MesPeloTeclado = meta.story({
  name: "Mês: escolher pelo teclado",
  parameters: {
    docs: {
      description: {
        story:
          "A grade é uma parada de Tab: as setas andam nas quatro direções e, na borda, passam ao ano vizinho.",
      },
    },
  },
  // O crítico: abrir, andar pela grade até outro ano e escolher grava o texto do ISO.
  play: async ({ canvas, canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Abrir calendário" }));
    const panel = await body.findByRole("dialog");
    const december = within(panel).getByRole("button", { name: "dezembro de 2026" });
    await waitFor(() => expect(december).toHaveFocus());
    // Da última célula, a seta passa ao primeiro mês do ano seguinte.
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(within(panel).getByRole("button", { name: "janeiro de 2027" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onChange).toHaveBeenLastCalledWith("2027-04");
    await expect(canvas.getByRole("textbox", { name: "Competência" })).toHaveValue("04/2027");
  },
});

export const Ano = meta.story({
  name: "Ano",
  parameters: {
    docs: { description: { story: "O valor é o número; a grade mostra 12 anos por página." } },
  },
  render: () => (
    <YearField label="Ano fiscal" hint="De 2020 em diante." defaultValue={2026} min={2020} />
  ),
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Abrir calendário" }));
    const panel = await body.findByRole("dialog");
    // O painel entra em fade: a grade fica à vista quando a entrada termina.
    await waitFor(() =>
      expect(within(panel).getByRole("grid", { name: "Anos de 2016 a 2027" })).toBeVisible(),
    );
    await expect(within(panel).getByRole("button", { name: "2019" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(within(panel).getByRole("button", { name: "2024" }));
    await expect(canvas.getByRole("textbox", { name: "Ano fiscal" })).toHaveValue("2024");
  },
});

export const Semana = meta.story({
  name: "Semana",
  parameters: {
    docs: {
      description: {
        story:
          "A semana do ISO, de segunda a domingo, com o número na margem; clicar num dia escolhe a semana dele.",
      },
    },
  },
  render: () => (
    <WeekField
      label="Semana do relatório"
      hint="De segunda a domingo."
      defaultValue="2026-W53"
      clearable
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("textbox", { name: "Semana do relatório" });
    await expect(input).toHaveValue("Semana 53 de 2026");
    await userEvent.click(input);
    const panel = await body.findByRole("dialog");
    // 9 de dezembro de 2026 é quarta: a semana 50 vai de 7 a 13.
    const day = panel.querySelector('button[data-day="2026-12-09"]');
    await userEvent.click(day as HTMLElement);
    await expect(input).toHaveValue("Semana 50 de 2026");
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { defaultOpen: true },
  parameters: {
    docs: {
      description: { story: "No celular, as células da grade têm 44px de altura." },
    },
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no painel e nas células da grade." } },
  },
  args: {
    defaultOpen: true,
    classNames: {
      popup: "border-primary-outline",
      cell: "rounded-full",
    },
  },
});
