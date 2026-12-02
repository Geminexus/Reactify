import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentProps } from "react";
import { fn } from "storybook/test";

import { Button } from "../actions/button/button";
import {
  agentDefaults,
  agentSchema,
  agentSections,
  savedAgent,
  type AgentFormValues,
} from "./agent-form.fixtures";
import { FormDialog } from "./form-dialog";
import { FormSubmitError } from "./form-submit-error";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type AgentFormDialogProps = ComponentProps<typeof FormDialog<typeof agentSchema>>;

const meta = {
  title: "Formulário/FormDialog",
  component: FormDialog<typeof agentSchema>,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Criar agente",
    description: "Ele fica em rascunho até você publicar.",
    submitLabel: "Criar agente",
    // Na tela, o schema é o gerado pelo Orval (ver agent-form.fixtures.ts).
    schema: agentSchema,
    sections: agentSections,
    defaultValues: agentDefaults,
    onSubmit: fn(async () => {
      await wait(800);
    }),
  },
  argTypes: {
    open: { control: false, description: "Estado controlado (a story abre pelo botão)." },
    onOpenChange: { action: "onOpenChange" },
    title: { control: "text", description: "Título; é o nome acessível do diálogo." },
    description: { control: "text", description: "Frase de apoio opcional." },
    submitLabel: {
      control: "text",
      description: "Verbo do envio. O diálogo fecha quando o `onSubmit` resolve.",
    },
    schema: { control: false, description: "Schema Zod do contrato; é a validação inteira." },
    sections: { control: "object", description: "Seções e campos, como no `FormBuilder`." },
    defaultValues: { control: "object", description: "Valores iniciais." },
    onSubmit: {
      description: "Recebe os valores validados; lance `FormSubmitError` para erro de servidor.",
    },
    loadDefaults: {
      control: false,
      description: "Busca os valores ao abrir (edição). Enquanto carrega, mostra o esqueleto.",
    },
    steps: {
      control: "object",
      description:
        "Etapas (wizard): `{ title, sectionIds }[]`. Próximo só avança com a etapa válida.",
    },
    id: { control: "text", description: "`id` do `<form>`." },
    confirmOnClose: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description:
        'Com alteração não salva, Esc, clique fora, o X e arrastar o sheet perguntam "Descartar alterações?". O Cancelar e o envio fecham direto.',
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Formulário num diálogo (bottom-sheet no celular): abre com valores iniciais, inclusive assíncronos, envia, trata etapas e pede "Descartar alterações?" antes de fechar com algo preenchido sem o Cancelar (Esc, clique fora, o X, arrastar o sheet). O Cancelar e o envio bem-sucedido fecham sem perguntar; \`confirmOnClose={false}\` desliga.

**Quando usar**
- Criar ou editar um item sem sair da lista (agente, credencial, automação).
- Cadastro em etapas curtas, com \`steps\`.

**Quando não usar**
- Formulário longo, que a pessoa preenche aos poucos: faça uma página com \`FormBuilder\`.
- Pergunta de sim ou não: use \`confirm()\`.

O gesto "voltar" do celular não é interceptado: o kit não conhece o histórico do navegador.`,
      },
    },
  },
} satisfies Meta<typeof FormDialog<typeof agentSchema>>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ trigger, ...props }: AgentFormDialogProps & { trigger: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        {trigger}
      </Button>
      <FormDialog
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          props.onOpenChange(next);
        }}
      />
    </>
  );
}

export const Playground: Story = {
  render: (args) => <Demo {...args} trigger="Criar agente" />,
};

export const Edicao: Story = {
  name: "Edição",
  args: {
    title: "Editar agente",
    description: undefined,
    submitLabel: "Salvar agente",
    loadDefaults: async () => {
      await wait(900);
      return savedAgent;
    },
  },
  render: (args) => <Demo {...args} trigger="Editar agente" />,
  parameters: {
    docs: {
      description: {
        story:
          "`loadDefaults` busca o agente ao abrir; o valor carregado não conta como alteração.",
      },
    },
  },
};

export const AlteracaoNaoSalva: Story = {
  name: "Alteração não salva",
  render: (args) => <Demo {...args} trigger="Criar agente" />,
  parameters: {
    docs: {
      description: {
        story:
          'Preencha um campo e tente fechar: Esc, clique fora, o X e arrastar o sheet pedem "Descartar alterações?". "Continuar editando" volta ao formulário com o que foi digitado; o Cancelar fecha direto.',
      },
    },
  },
};

export const Carregando: Story = {
  args: {
    title: "Editar agente",
    submitLabel: "Salvar agente",
    loadDefaults: () => new Promise<Partial<AgentFormValues>>(() => {}),
  },
  render: (args) => <Demo {...args} trigger="Editar agente" />,
};

export const ErroAoCarregar: Story = {
  name: "Erro ao carregar",
  args: {
    title: "Editar agente",
    submitLabel: "Salvar agente",
    loadDefaults: async () => {
      await wait(400);
      throw new Error("offline");
    },
  },
  render: (args) => <Demo {...args} trigger="Editar agente" />,
};

export const ErroAoSalvar: Story = {
  name: "Erro ao salvar",
  args: {
    title: "Editar agente",
    submitLabel: "Salvar agente",
    defaultValues: { ...savedAgent, usesOwnKey: false },
    onSubmit: fn(async () => {
      await wait(500);
      throw new FormSubmitError({
        fieldErrors: { name: "Já existe um agente com este nome." },
        formError: "O agente foi alterado por outra pessoa enquanto você editava.",
      });
    }),
  },
  render: (args) => <Demo {...args} trigger="Editar agente" />,
};

export const Etapas: Story = {
  args: {
    steps: [
      { title: "Identidade", sectionIds: ["identity"] },
      { title: "Modelo", sectionIds: ["model"] },
      { title: "Capacidades", sectionIds: ["capabilities", "execution"] },
    ],
  },
  render: (args) => <Demo {...args} trigger="Criar agente" />,
  parameters: {
    docs: {
      description: {
        story:
          "Próximo, ou Enter num campo, valida só a etapa atual e avança; o envio só acontece na última etapa.",
      },
    },
  },
};

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    title:
      "Editar o agente de conferência de notas fiscais eletrônicas de fornecedores internacionais",
    description:
      "As alterações valem para as próximas execuções; as que estão em andamento seguem com a configuração anterior.",
    submitLabel: "Salvar agente",
    defaultValues: {
      ...savedAgent,
      name: "Conferência de notas fiscais eletrônicas de fornecedores internacionais",
    },
  },
  render: (args) => <Demo {...args} trigger="Editar agente" />,
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  render: (args) => <Demo {...args} trigger="Criar agente" />,
};
