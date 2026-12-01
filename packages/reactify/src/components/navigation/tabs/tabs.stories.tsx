import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActivityIcon, FileTextIcon, SettingsIcon } from "lucide-react";

import { Tabs } from "./tabs";

const meta = {
  title: "Navegação/Tabs",
  component: Tabs,
  args: {
    label: "Seções do agente",
    variant: "line",
    tabs: [
      {
        value: "runs",
        label: "Execuções",
        icon: <ActivityIcon />,
        count: 128,
        content: <p className="py-4 text-body">128 execuções neste mês.</p>,
      },
      {
        value: "files",
        label: "Arquivos",
        icon: <FileTextIcon />,
        count: 14,
        content: <p className="py-4 text-body">14 arquivos gerados.</p>,
      },
      {
        value: "settings",
        label: "Configurações",
        icon: <SettingsIcon />,
        content: <p className="py-4 text-body">Modelo, instruções e capacidades.</p>,
      },
    ],
  },
  argTypes: {
    label: { control: "text", description: "Nome acessível da lista de abas." },
    variant: {
      control: "inline-radio",
      options: ["default", "line"],
      table: { defaultValue: { summary: "line" } },
      description: "`line` é o padrão do produto; `default` em fundo de cartão.",
    },
    tabs: {
      control: "object",
      description: "Abas: `value`, `label`, `icon?`, `count?`, `disabled?`, `content?`.",
    },
    value: { control: false, description: "Controlado; sem ele a primeira aba começa ativa." },
    onValueChange: { action: "onValueChange" },
  },
  parameters: {
    docs: {
      description: {
        component: `Abas a partir de uma lista de configuração.

**Quando usar**
- Seções irmãs da mesma entidade, que a pessoa alterna sem perder o contexto.

**Quando não usar**
- Para etapas em sequência: use \`Stepper\`.
- Para destinos diferentes do app: use a navegação principal.`,
      },
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ComDesabilitada: Story = {
  name: "Com aba desabilitada",
  args: {
    tabs: [
      { value: "runs", label: "Execuções", content: <p className="py-4 text-body">Lista.</p> },
      { value: "files", label: "Arquivos", disabled: true },
    ],
  },
};

export const Celular: Story = {
  name: "Celular (lista rola)",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    tabs: [
      "Execuções",
      "Arquivos",
      "Automações",
      "Capacidades",
      "Configurações",
      "Histórico de alterações",
    ].map((label, index) => ({
      value: `t${index}`,
      label,
      content: <p className="py-4 text-body">{label}</p>,
    })),
  },
};
