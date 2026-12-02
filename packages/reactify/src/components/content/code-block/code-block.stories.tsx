import type { Meta, StoryObj } from "@storybook/react-vite";

import { CodeBlock } from "./code-block";

const sample = `{
  "pedido": "PC-2026-0911",
  "cliente": { "nome": "Mercado Central", "cidade": "Goiânia" },
  "itens": [
    { "sku": "CAN-350", "quantidade": 24, "preco": 39.9 },
    { "sku": "LUM-0042", "quantidade": 2, "preco": 189.0 }
  ],
  "entrega": { "prazoDias": 3, "frete": "expresso" }
}`;

const typescriptSample = `type InvoiceStatus = "draft" | "sent" | "paid";

interface Invoice {
  id: string;
  customer: string;
  total: number;
  status: InvoiceStatus;
}

// Soma o que ainda falta receber dos clientes.
export function openBalance(invoices: Invoice[]): number {
  return invoices
    .filter((invoice) => invoice.status !== "paid")
    .reduce((sum, invoice) => sum + invoice.total, 0);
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
- Saída de comando, requisição e resposta de API, configuração em JSON, trechos de código.
- Fora de uma conversa, importe com \`React.lazy\` para o shiki não entrar no pacote da tela.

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

export const ArquivoTypeScript: Story = {
  name: "Arquivo TypeScript",
  parameters: {
    docs: {
      description: {
        story: "Um arquivo inteiro, com título, linhas numeradas e comentário.",
      },
    },
  },
  args: {
    title: "invoices.ts",
    language: "ts",
    lineNumbers: true,
    code: typescriptSample,
  },
};

export const SemLinguagem: Story = {
  name: "Sem linguagem",
  args: { language: undefined, code: "Erro 422: o campo CEP de entrega é obrigatório." },
};

export const Celular: Story = { globals: { viewport: { value: "celular", isRotated: false } } };

export const TextosLongos: Story = {
  name: "Linhas longas",
  args: {
    language: "bash",
    code: "curl -X POST https://example.com/api/pedidos/PC-2026-0911/entregas -H 'Content-Type: application/json' -d '{\"observacao\":\"Entregar na doca 3, das 8h às 12h, com conferência das notas fiscais no recebimento\"}'",
  },
};

export const TextosLongosQuebrando: Story = {
  name: "Linhas longas quebrando",
  args: { ...TextosLongos.args, wrap: true },
};
