import type { Meta, StoryObj } from "@storybook/react-vite";

import { CodeBlock } from "./code-block";

const sample = `{
  "agente": "Conferente",
  "entrada": { "notas": 42, "pedido": "PC-2026-0911" },
  "politica": { "limiteDeCusto": 0.5, "aprovacao": "humana" }
}`;

const meta = {
  title: "Conteúdo/CodeBlock",
  component: CodeBlock,
  args: { code: sample, language: "json", wrap: false, lineNumbers: false },
  argTypes: {
    code: { control: "text", description: "O código." },
    language: {
      control: "text",
      description: "Linguagem do destaque (`ts`, `json`, `bash`, `sql`…); fora da lista, sem cor.",
    },
    title: {
      control: "text",
      description: "Nome do arquivo; sem ele, o cabeçalho mostra a linguagem.",
    },
    wrap: {
      control: "boolean",
      description: "Quebra linha longa em vez de rolar.",
      table: { defaultValue: { summary: "false" } },
    },
    lineNumbers: {
      control: "boolean",
      description: "Numera as linhas.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Código com destaque de sintaxe (shiki, carregado sob demanda) e botão de copiar. Em stream, só as linhas novas são coloridas.

**Quando usar**
- Entrada e saída de ferramenta, configuração em JSON, trechos de código.
- Fora do chat, importe com \`React.lazy\` para o shiki não entrar no pacote da tela.

**Quando não usar**
- Para identificador curto no meio do texto: use \`code\` inline (o \`Markdown\` já faz).
- Para texto longo que não é código: use o \`Markdown\`.`,
      },
    },
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ComTitulo: Story = {
  name: "Com título e linhas numeradas",
  args: {
    title: "conciliar.sql",
    language: "sql",
    lineNumbers: true,
    code: "select filial, sum(valor) as total\nfrom lancamentos\nwhere conciliado = false\ngroup by filial;",
  },
};

export const SemLinguagem: Story = {
  name: "Sem linguagem",
  args: { language: undefined, code: "Erro 422: o campo modelo é obrigatório." },
};

export const Celular: Story = { globals: { viewport: { value: "celular", isRotated: false } } };

export const TextosLongos: Story = {
  name: "Linhas longas",
  args: {
    language: "bash",
    code: "curl -X POST https://example.com/api/agentes/ag_7q3k/execucoes -H 'Content-Type: application/json' -d '{\"entrada\":\"Conferir as notas fiscais do pedido PC-2026-0911 contra o recebimento\"}'",
  },
};

export const TextosLongosQuebrando: Story = {
  name: "Linhas longas quebrando",
  args: { ...TextosLongos.args, wrap: true },
};
