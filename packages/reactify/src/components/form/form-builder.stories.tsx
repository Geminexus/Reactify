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
import type { FormSection } from "./field-types";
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
        "Seções com título, descrição e campos tipados (`type`, `name`, `label`, `help`, `placeholder`, `colSpan`, `show`).",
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
