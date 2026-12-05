import { fn } from "storybook/test";
import { z } from "zod";

import { fieldsSchema, oneField } from "./field-stories.fixtures";
import type { FieldConfig } from "@geminexus/reactify/components/form/field-types";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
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
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  parameters: {
    docs: {
      description: {
        component:
          "`date`: data sem hora, digitada com máscara ou escolhida no calendário; com `range`, um intervalo. Os dias do calendário têm 44px abaixo de 768px (`md`) e 32px a partir dele. A visão geral está em Formulário/Campos.",
      },
    },
  },
});

export const Data = meta.story({
  args: { defaultValues: { date: new Date(2027, 0, 15) } },
  parameters: {
    docs: {
      description: {
        story:
          'Digita-se com máscara no formato do `locale` do `KitProvider` ("dd/mm/aaaa" em pt-BR) ou escolhe-se no calendário, pelo ícone. No calendário, o rótulo do mês abre a grade de meses, e o ano no topo dela abre a de anos; hoje tem contorno fixo. O valor é um `Date`; texto incompleto, de data que não existe ou fora dos limites não vira valor e mostra o motivo ao sair do campo.',
      },
    },
  },
});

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

export const DataComLimites = meta.story({
  name: "Data com limites",
  render: () => (
    <DateExample
      field={{
        name: "date",
        label: "Início da campanha",
        hint: "Entre 01/12/2026 e 31/03/2027.",
        min: new Date(2026, 11, 1),
        max: new Date(2027, 2, 31),
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`min` e `max` desabilitam os dias de fora no calendário, param a navegação (e os meses e anos de fora nas grades) e fazem a data digitada fora deles mostrar erro.",
      },
    },
  },
});

export const DataSemFimDeSemana = meta.story({
  name: "Data sem fim de semana",
  render: () => (
    <DateExample
      field={{
        name: "date",
        label: "Dia da coleta",
        isDateDisabled: (date) => date.getDay() === 0 || date.getDay() === 6,
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`isDateDisabled` bloqueia os dias que a função apontar (aqui, sábado e domingo): desabilitados no calendário e com erro se digitados.",
      },
    },
  },
});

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
        story:
          '`range`: o valor é `{ from, to }`. O primeiro clique no calendário marca uma ponta, o segundo fecha o intervalo e o calendário. O campo mostra "dd/mm/aaaa – dd/mm/aaaa" e não aceita digitação: o intervalo se escolhe no calendário (clicar no texto também o abre).',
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
        story:
          "`holidays` marca os dias com um ponto e mostra o nome em tooltip; o nome entra também no nome acessível do dia. O feriado não fica bloqueado (para isso, `isDateDisabled`).",
      },
    },
  },
});

const invoiceSchema = z.object({
  dueDate: z.iso.date("Informe o vencimento no formato dd/mm/aaaa."),
  billingPeriod: z.object({ from: z.iso.date(), to: z.iso.date() }),
});

export const EdicaoComDataIso = meta.story({
  name: "Edição com data em texto ISO",
  render: () => (
    <FormBuilder
      schema={invoiceSchema}
      sections={[
        {
          fields: [
            {
              type: "date",
              name: "dueDate",
              label: "Vencimento da fatura",
              valueFormat: "iso",
              colSpan: 6,
            },
            {
              type: "date",
              name: "billingPeriod",
              label: "Período de cobrança",
              range: true,
              valueFormat: "iso",
              colSpan: 6,
            },
          ],
        },
      ]}
      defaultValues={{
        dueDate: "2026-12-10",
        billingPeriod: { from: "2026-11-01", to: "2026-11-30" },
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Salvar fatura"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`valueFormat: "iso"`: o valor é o texto "yyyy-MM-dd" (e `{ from, to }` em texto com `range`), como a API devolve e o `z.iso.date()` valida; o campo mostra no formato do `locale`. O texto vale para o dia local, sem passar por UTC. Texto digitado que não vira data segue como o próprio texto, e o schema o recusa. No intervalo, Enter, espaço e Alt+↓ abrem o calendário.',
      },
    },
  },
});

export const DataEmOutroLocale = meta.story({
  name: "Data em outro locale",
  render: () => (
    <KitProvider locale="en-US">
      <DateExample field={{ name: "date", label: "Restock on" }} />
    </KitProvider>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Com `KitProvider locale="en-US"`, a digitação segue "mm/dd/yyyy" e o calendário fala inglês. O calendário conhece pt-BR, pt-PT, en-US, en e es; outro locale faz o campo falhar ao montar, com a lista dos aceitos no erro. As letras do padrão vêm das mensagens (`datePartLetters`).',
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
        story:
          "As partes da moldura (`fieldParts`, chave `Field`) somadas às próprias da data (`dateFieldParts`, chave `DateField`): `popup` é o popover que o botão de calendário abre e `calendar`, o calendário dentro dele. Abra o calendário para ver as duas. Os dias do calendário têm 44px abaixo de 768px (`md`) e 32px a partir dele.",
      },
    },
  },
});
