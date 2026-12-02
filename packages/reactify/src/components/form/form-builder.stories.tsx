import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { z } from "zod";

import {
  agentDefaults,
  agentSchema,
  agentSections,
  savedAgent,
  type AgentFormValues,
} from "./agent-form.fixtures";
import { Button } from "../actions/button/button";
import type { CustomFieldProps } from "./field-types";
import type { FormSection } from "./form-sections";
import { FormBuilder } from "./form-builder";
import { FormSubmitError } from "./form-submit-error";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const meta = {
  title: "Formulário/FormBuilder",
  component: FormBuilder<typeof agentSchema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
  args: {
    // Na tela, o schema é o gerado pelo Orval (ver agent-form.fixtures.ts).
    schema: agentSchema,
    sections: agentSections,
    defaultValues: agentDefaults,
    onSubmit: fn(async () => {
      await wait(800);
    }),
    submitLabel: "Criar agente",
  },
  argTypes: {
    schema: {
      control: false,
      description:
        "Schema Zod do contrato (gerado pelo Orval quando existe). É a validação inteira: a config não repete `required` nem `max`.",
    },
    sections: {
      control: "object",
      description:
        'Seções com título, descrição, `collapsible` e `sections` aninhadas, e campos tipados (`type`, `name`, `label`, `hint`, `placeholder`, `colSpan`, `show`, `component`). Uma entrada `type: "repeat"` é a seção repetível.',
    },
    defaultValues: { control: "object", description: "Valores iniciais." },
    onSubmit: {
      description:
        "Recebe os valores validados. Lance `FormSubmitError` para mostrar erro no campo ou no topo.",
    },
    submitLabel: {
      control: "text",
      description: "Verbo do botão de enviar; sem ele, o botão fica de fora (use `form={id}`).",
    },
    id: { control: "text", description: "`id` do `<form>`, para um botão de fora enviar." },
  },
  parameters: {
    docs: {
      description: {
        component: `Formulário montado a partir de seções e campos tipados, validado pelo schema Zod, com react-hook-form por baixo. A tela nunca chama \`useForm\`.

**Quando usar**
- Formulário repetitivo de cadastro e edição (agentes, capacidades, credenciais, automações).
- Erro do servidor por campo: o adaptador do app converte Problem Details em \`FormSubmitError\`.

**Quando não usar**
- Formulário com lógica entre campos além de mostrar ou esconder: escreva à mão com os campos do kit.
- Dentro de um diálogo: use o \`FormDialog\`, que já protege contra perder alterações.`,
      },
    },
  },
} satisfies Meta<typeof FormBuilder<typeof agentSchema>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Edicao: Story = {
  name: "Edição",
  args: {
    defaultValues: savedAgent,
    submitLabel: "Salvar agente",
    sections: agentSections.map((section) => ({
      ...section,
      fields: section.fields.map((field) =>
        field.type === "secret" ? { ...field, configured: true } : field,
      ),
    })) as FormSection<AgentFormValues>[],
  },
  parameters: {
    docs: {
      description: {
        story:
          'Agente já salvo: o segredo mostra só "Definido" e o botão Substituir; o valor nunca vem para a tela.',
      },
    },
  },
};

export const ErrosDeValidacao: Story = {
  name: "Erros de validação",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Criar agente" }));
    await expect(await canvas.findByRole("textbox", { name: "Nome" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
  parameters: {
    docs: {
      description: {
        story: "Enviar vazio: cada campo mostra o erro do schema, com ícone e texto.",
      },
    },
  },
};

export const ErroDoServidor: Story = {
  name: "Erro do servidor",
  args: {
    defaultValues: { ...savedAgent, usesOwnKey: false },
    submitLabel: "Salvar agente",
    onSubmit: fn(async () => {
      await wait(500);
      throw new FormSubmitError({
        fieldErrors: {
          name: "Já existe um agente com este nome.",
          "executionPolicy.timeoutMs": "O tempo máximo passa do limite do plano.",
        },
      });
    }),
  },
  parameters: {
    docs: {
      description: {
        story:
          "O servidor recusou: o erro de `name` aparece no campo; o de um campo que o formulário não tem vai para o topo.",
      },
    },
  },
};

const conditionalSchema = z.object({
  name: z.string().min(1),
  usesOwnKey: z.boolean().optional(),
  apiKey: z.string().min(20),
});

export const CampoCondicional: StoryObj<typeof FormBuilder<typeof conditionalSchema>> = {
  name: "Campo condicional",
  args: {
    schema: conditionalSchema,
    defaultValues: { name: "Resumo diário", usesOwnKey: false },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        fields: [
          { type: "text", name: "name", label: "Nome" },
          { type: "switch", name: "usesOwnKey", label: "Usar chave própria do provedor" },
          {
            type: "secret",
            name: "apiKey",
            label: "Chave de API",
            show: (values) => values.usesOwnKey === true,
          },
        ],
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "`show` é uma função pura dos valores. Escondido, o campo sai da validação: aqui dá para salvar sem chave até ligar a opção.",
      },
    },
  },
};

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    defaultValues: {
      ...savedAgent,
      name: "Conferência de notas fiscais eletrônicas de fornecedores internacionais",
      description:
        "Confere cada nota fiscal recebida por e-mail contra o pedido de compra, aponta divergência de valor, imposto ou quantidade e abre um chamado para o financeiro com o arquivo anexado e o resumo da diferença encontrada.",
      capabilities: ["web-search", "read-files", "send-email", "open-ticket", "query-crm"],
    },
  },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
};

// Controle próprio de quem usa o kit: agenda em cron, com atalhos. O campo
// de texto leva o `id` (recebe o rótulo do FormBuilder) e cita a ajuda e os
// erros que o FormBuilder desenha em volta (`describedBy`).
const cronPresets = [
  { label: "Todo dia às 8h", value: "0 8 * * *" },
  { label: "Segunda às 9h", value: "0 9 * * 1" },
  { label: "De hora em hora", value: "0 * * * *" },
];

function CronField({
  id,
  name,
  value,
  onChange,
  onBlur,
  error,
  describedBy,
  readonly,
}: CustomFieldProps) {
  const cron = typeof value === "string" ? value : "";
  return (
    <div className="flex flex-col gap-2">
      <input
        id={id}
        name={name}
        value={cron}
        readOnly={readonly}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="h-11 rounded-sm border border-input bg-transparent px-2.5 font-mono text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush aria-invalid:border-destructive md:h-9 md:text-body"
      />
      <div className="flex flex-wrap gap-2">
        {cronPresets.map((preset) => (
          <Button
            key={preset.value}
            size="sm"
            variant={cron === preset.value ? "tonal" : "outlined"}
            aria-pressed={cron === preset.value}
            onClick={() => onChange(preset.value)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

// Controle que desenha o próprio rótulo, a ajuda e os erros
// (`customErrorHandling`).
function SlugField({ id, value, onChange, onBlur, error }: CustomFieldProps) {
  const slug = typeof value === "string" ? value : "";
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
      <label htmlFor={id} className="text-ui text-foreground">
        Endereço público
      </label>
      <div className="flex items-center gap-1 font-mono text-ui text-muted-foreground">
        <span>monorepo de origem.app/a/</span>
        <input
          id={id}
          value={slug}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-own-error` : undefined}
          className="min-w-0 flex-1 rounded-xs border-b border-input bg-transparent text-foreground outline-none focus-visible:border-ring focus-visible:focus-outline-flush"
        />
      </div>
      {error && (
        <ul id={`${id}-own-error`} className="text-ui text-destructive">
          {error.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

const customSchema = z.object({
  schedule: z.string().regex(/^(\S+ ){4}\S+$/, "Use as 5 partes do cron, como 0 8 * * *."),
  slug: z
    .string()
    .min(3, "Use ao menos 3 caracteres.")
    .regex(/^[a-z0-9-]*$/, "Use só letras minúsculas, números e hífen."),
});

export const CampoCustomizado: StoryObj<typeof FormBuilder<typeof customSchema>> = {
  name: "Campo customizado",
  args: {
    schema: customSchema,
    defaultValues: { schedule: "0 8 * * *", slug: "" },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        fields: [
          {
            type: "text",
            name: "schedule",
            label: "Agenda",
            hint: "Minuto, hora, dia, mês e dia da semana; ou um atalho.",
            component: CronField,
          },
          {
            type: "text",
            name: "slug",
            label: "Endereço público",
            component: SlugField,
            customErrorHandling: true,
          },
        ],
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Qualquer campo aceita `component`. A agenda usa a moldura do FormBuilder (rótulo ligado ao `id`, ajuda e erros); o endereço, com `customErrorHandling`, desenha os próprios. O valor passa pelo formulário nos dois: validação, estado de alterado e `show`.",
      },
    },
  },
};

const sectionsSchema = z.object({
  name: z.string().min(1),
  email: z.email("Use um e-mail válido."),
  phone: z.string().optional(),
  street: z.string().min(1),
  city: z.string().min(1),
});

export const Secoes: StoryObj<typeof FormBuilder<typeof sectionsSchema>> = {
  name: "Seções aninhadas e recolhíveis",
  args: {
    schema: sectionsSchema,
    defaultValues: { name: "", email: "", phone: "", street: "", city: "" },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        title: "Responsável",
        description: "Quem responde pelas execuções deste agente.",
        fields: [{ type: "text", name: "name", label: "Nome" }],
        sections: [
          {
            title: "Contato",
            collapsible: true,
            fields: [
              { type: "text", name: "email", label: "E-mail", colSpan: 6 },
              { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
            ],
          },
          {
            title: "Endereço",
            description: "Recolhida, a seção mantém os valores e segue validando.",
            collapsible: true,
            fields: [
              { type: "text", name: "street", label: "Rua", colSpan: 8 },
              { type: "text", name: "city", label: "Cidade", colSpan: 4 },
            ],
          },
        ],
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Seções dentro de seções, com título e descrição opcionais. Na recolhível, o título é o botão (`aria-expanded`). Recolher é só visual: enviar com erro numa seção recolhida a abre e leva o foco ao campo.",
      },
    },
  },
};

const repeatSchema = z.object({
  contacts: z
    .array(
      z.object({
        name: z.string().min(1),
        email: z.email("Use um e-mail válido."),
      }),
    )
    .min(1),
});

export const SecaoRepetivel: StoryObj<typeof FormBuilder<typeof repeatSchema>> = {
  name: "Seção repetível",
  args: {
    schema: repeatSchema,
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        title: "Contatos de alerta",
        description: "De 1 a 3 pessoas recebem o aviso quando uma execução falha.",
        fields: [
          {
            type: "repeat",
            name: "contacts",
            min: 1,
            max: 3,
            addLabel: "Adicionar contato",
            renderItemTitle: (index) => `Contato ${index + 1}`,
            fields: [
              { type: "text", name: "name", label: "Nome", colSpan: 6 },
              { type: "text", name: "email", label: "E-mail", colSpan: 6 },
            ],
          },
        ],
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Cada item fica em `contacts.índice.campo`. O remover some no `min` e o adicionar, no `max`. Adicionar leva o foco ao primeiro campo do item novo; remover, ao item anterior.",
      },
    },
  },
};

const stackedSchema = z.object({
  password: z
    .string()
    .min(12, "Use ao menos 12 caracteres.")
    .regex(/\d/, "Inclua um número.")
    .regex(/[A-Z]/, "Inclua uma letra maiúscula."),
});

export const ErrosEmpilhados: StoryObj<typeof FormBuilder<typeof stackedSchema>> = {
  name: "Erros empilhados",
  args: {
    schema: stackedSchema,
    defaultValues: { password: "senha" },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [{ fields: [{ type: "text", name: "password", label: "Senha do cofre" }] }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }));
    await expect(await canvas.findByRole("button", { name: "Mais 2 erros" })).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story:
          'Com vários erros, o campo mostra o primeiro e o selo "+N", que abre os demais num popover. O leitor de tela ouve todos pela descrição do campo.',
      },
    },
  },
};

export const Tremor: Story = {
  name: "Tremor no envio com erro",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Criar agente" }));
    await expect(canvas.getByRole("textbox", { name: "Nome" })).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          "Enviar com erro faz os campos com erro tremerem uma vez (320ms) e leva o foco ao primeiro. Cada envio com erro treme de novo; o erro que aparece ao digitar, não. No movimento reduzido não há tremor.",
      },
    },
  },
};
