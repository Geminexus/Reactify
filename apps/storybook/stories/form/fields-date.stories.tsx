import { expect, fn, userEvent, within } from "storybook/test";
import { z } from "zod";

import { fieldsSchema, oneField } from "./field-stories.fixtures";
import type { FieldConfig } from "@geminexus/reactify/components/form/field-types";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos/Data",
  component: FormBuilder<typeof fieldsSchema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    schema: fieldsSchema,
    sections: oneField("date").sections,
    defaultValues: { date: new Date(2027, 0, 15) },
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  parameters: {
    docs: {
      description: {
        component: "O campo `date`: data sem hora, digitada ou escolhida no calendário.",
      },
    },
  },
});

export const Playground = meta.story();

const dateSchema = z.object({ date: z.date().optional() });

/** Um campo de data num formulário de exemplo. */
function DateExample({
  field,
}: {
  field: Omit<Extract<FieldConfig<z.infer<typeof dateSchema>>, { type: "date" }>, "type">;
}) {
  return (
    <FormBuilder
      schema={dateSchema}
      sections={[{ fields: [{ type: "date", ...field }] }]}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  );
}

const rangeSchema = z.object({ period: z.object({ from: z.date(), to: z.date() }).optional() });

export const DataIntervalo = meta.story({
  name: "Data em intervalo",
  render: () => (
    <FormBuilder
      schema={rangeSchema}
      sections={[
        {
          fields: [
            {
              type: "date",
              name: "period",
              label: "Período do relatório",
              range: true,
              clearable: true,
            },
          ],
        },
      ]}
      defaultValues={{ period: { from: new Date(2026, 10, 3), to: new Date(2026, 10, 14) } }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`range`: o valor é `{ from, to }`, escolhido no calendário.",
      },
    },
  },
});

export const IntervaloComAtalhos = meta.story({
  name: "Intervalo com atalhos",
  render: () => (
    <FormBuilder
      schema={rangeSchema}
      sections={[
        {
          fields: [
            {
              type: "date",
              name: "period",
              label: "Período das vendas",
              range: true,
              presets: true,
              clearable: true,
            },
          ],
        },
      ]}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O painel vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("textbox", { name: "Período das vendas" });
    await userEvent.click(canvas.getByRole("button", { name: "Abrir calendário" }));
    const presets = within(await body.findByRole("group", { name: "Atalhos de período" }));
    await userEvent.click(presets.getByRole("button", { name: "Este mês" }));
    // O período depende do dia de hoje: confere a forma, não a data.
    await expect((input as HTMLInputElement).value).toMatch(
      /^01\/\d{2}\/\d{4} – \d{2}\/\d{2}\/\d{4}$/,
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`presets` com `range`: atalhos de período ao lado do calendário (acima dele em tela estreita). O atalho do valor fica marcado.",
      },
    },
  },
});

const dateTimeSchema = z.object({ pickup: z.date().optional() });

export const DataEHora = meta.story({
  name: "Data e hora",
  render: () => (
    <FormBuilder
      schema={dateTimeSchema}
      sections={[
        {
          fields: [
            {
              type: "datetime",
              name: "pickup",
              label: "Retirada na loja",
              min: new Date(2026, 11, 8, 9, 0),
              max: new Date(2026, 11, 20, 18, 0),
              step: 15,
              clearable: true,
            },
          ],
        },
      ]}
      defaultValues={{ pickup: new Date(2026, 11, 15, 14, 30) }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("textbox", { name: "Retirada na loja" });
    await expect(input).toHaveValue("15/12/2026 14:30");

    await userEvent.click(canvas.getByRole("button", { name: "Abrir calendário e horários" }));
    // O dia mantém o painel aberto com a hora que havia; o horário fecha.
    await userEvent.click(await body.findByRole("button", { name: /16 de dezembro de 2026/ }));
    await expect(input).toHaveValue("16/12/2026 14:30");
    await userEvent.click(body.getByRole("option", { name: "09:15" }));
    await expect(input).toHaveValue("16/12/2026 09:15");
  },
  parameters: {
    docs: {
      description: {
        story:
          "O campo `datetime`: um `Date` com dia e hora, digitado com máscara ou escolhido no painel (calendário e horários do dia), com `min`, `max` e `step`.",
      },
    },
  },
});

/** Alguns feriados nacionais de 2026. */
const holidays2026 = [
  { date: new Date(2026, 3, 3), name: "Sexta-feira Santa" },
  { date: new Date(2026, 3, 21), name: "Tiradentes" },
  { date: new Date(2026, 4, 1), name: "Dia do Trabalho" },
  { date: new Date(2026, 8, 7), name: "Independência do Brasil" },
  { date: new Date(2026, 9, 12), name: "Nossa Senhora Aparecida" },
  { date: new Date(2026, 10, 2), name: "Finados" },
  { date: new Date(2026, 10, 15), name: "Proclamação da República" },
  { date: new Date(2026, 10, 20), name: "Dia da Consciência Negra" },
  { date: new Date(2026, 11, 25), name: "Natal" },
];

export const DataComFeriados = meta.story({
  name: "Data com feriados",
  render: () => (
    <DateExample field={{ name: "date", label: "Data da entrega", holidays: holidays2026 }} />
  ),
  parameters: {
    docs: {
      description: {
        story: "`holidays` marca os dias, com o nome em tooltip; abra o calendário.",
      },
    },
  },
});

export const Hora = meta.story({
  args: {
    sections: [
      {
        fields: [
          {
            type: "time",
            name: "time",
            label: "Horário da entrega",
            min: "08:00",
            max: "18:00",
            step: 15,
            clearable: true,
            classNames: { popup: "shadow-lg", option: "font-medium" },
          },
        ],
      },
    ],
    defaultValues: { time: "14:30" },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // A lista vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("textbox", { name: "Horário da entrega" });
    await expect(input).toHaveValue("14:30");

    await userEvent.click(canvas.getByRole("button", { name: "Abrir horários" }));
    await userEvent.click(await body.findByRole("option", { name: "09:15" }));
    await expect(input).toHaveValue("09:15");
  },
  parameters: {
    docs: {
      description: {
        story:
          "O campo `time`: hora digitada com máscara ou escolhida na lista (`step`, `min`, `max`), com `classNames` nas partes `popup` e `option`.",
      },
    },
  },
});

export const Customizado = meta.story({
  render: () => (
    <DateExample
      field={{
        name: "date",
        label: "Vencimento da fatura",
        hint: "A cobrança sai por e-mail cinco dias antes desta data.",
        holidays: holidays2026,
        clearable: true,
        classNames: {
          label: "font-medium",
          hint: "italic",
          box: "bg-muted/40",
          control: "font-medium",
          popup: "shadow-lg",
          calendar: "p-4",
        },
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`classNames` na moldura e nas partes da data (`popup` e `calendar`).",
      },
    },
  },
});
