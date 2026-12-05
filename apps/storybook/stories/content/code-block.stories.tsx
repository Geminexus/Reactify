import { DownloadIcon } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { defaultCodeTheme, type CodeTheme } from "@geminexus/reactify/lib/highlighter";
import preview from "../../.storybook/preview";

// Tema alternativo da story "Tema", com contraste AA sobre as superfícies do
// kit nos dois modos (conferido pelo a11y das stories como testes).
const softTheme: CodeTheme = {
  light: () => import("shiki/themes/github-light-default.mjs"),
  dark: () => import("shiki/themes/github-dark-dimmed.mjs"),
};

const invoiceSample = `{
  "fatura": "FT-2026-1187",
  "cliente": "Mercado Central",
  "emitidaEm": "2026-11-28",
  "itens": [
    { "produto": "Caneca 350 ml", "quantidade": 24, "valor": 957.6 },
    { "produto": "Luminária de mesa", "quantidade": 2, "valor": 378.0 }
  ],
  "paga": false,
  "observacao": null
}`;

const orderDiff = `@@ pedido PC-2026-0911 @@
 cliente: Mercado Central
-entrega: normal (5 dias úteis)
+entrega: expressa (2 dias úteis)
 itens:
   - CAN-350 x 24
-  - LUM-0042 x 1
+  - LUM-0042 x 2
+  - ETQ-0100 x 50
 total: R$ 1.345,60`;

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

const meta = preview.meta({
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
      description:
        "Nome do arquivo (texto ou nó com ícone); também nomeia o código no leitor de tela. Sem ele, o cabeçalho mostra a linguagem.",
    },
    actions: {
      control: false,
      description: "Ações do bloco (baixar, abrir no editor), antes do botão de copiar.",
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
    theme: {
      control: false,
      description:
        'Tema do realce, `{ light, dark }`, cada um um loader `() => import("shiki/themes/<nome>.mjs")` estável (constante de módulo). Configurável nos padrões (`defaults.CodeBlock.theme`), e aí vale também para os blocos do `Markdown`.',
      table: { defaultValue: { summary: "defaultCodeTheme" } },
    },
    className: { control: "text", description: "Classe da raiz." },
    classNames: {
      control: "object",
      description:
        "Classes por parte: `header`, `title`, `actions`, `copy`, `content` e `line` (`codeBlockParts`).",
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
});

export const Playground = meta.story();

export const ComTitulo = meta.story({
  name: "Com título e linhas numeradas",
  args: {
    title: "conciliar.sql",
    language: "sql",
    lineNumbers: true,
    code: "select filial, sum(valor) as total\nfrom lancamentos\nwhere conciliado = false\ngroup by filial;",
  },
});

export const ArquivoTypeScript = meta.story({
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
});

export const SemLinguagem = meta.story({
  name: "Sem linguagem",
  args: { language: undefined, code: "Erro 422: o campo CEP de entrega é obrigatório." },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const TextosLongos = meta.story({
  name: "Linhas longas",
  args: {
    language: "bash",
    code: "curl -X POST https://example.com/api/pedidos/PC-2026-0911/entregas -H 'Content-Type: application/json' -d '{\"observacao\":\"Entregar na doca 3, das 8h às 12h, com conferência das notas fiscais no recebimento\"}'",
  },
});

export const TextosLongosQuebrando = meta.story({
  name: "Linhas longas quebrando",
  args: { ...TextosLongos.input.args, wrap: true },
});

export const Tema = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          'A mesma fatura em dois temas: à esquerda o padrão (`defaultCodeTheme`: `github-light-high-contrast` e `github-dark-default`), à direita `github-light-default` e `github-dark-dimmed`. O tema é `{ light, dark }`, com loaders estáveis (`() => import("shiki/themes/<nome>.mjs")`, constante de módulo). Para o app inteiro, use `KitProvider defaults={{ CodeBlock: { theme } }}`: vale também para os blocos do `Markdown`. O contraste AA de um tema próprio sobre o bloco é de quem o escolhe. Lado a lado a partir de 768px (`md`); abaixo, um sobre o outro.',
      },
    },
  },
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <CodeBlock
        code={invoiceSample}
        language="json"
        title="fatura.json"
        theme={defaultCodeTheme}
      />
      <CodeBlock code={invoiceSample} language="json" title="fatura.json" theme={softTheme} />
    </div>
  ),
  // Espera os dois blocos coloridos: o a11y roda depois do `play`, então
  // mede o contraste das cores dos dois temas, não o texto ainda sem cor.
  play: async ({ canvasElement }) => {
    await waitFor(
      () => {
        const blocks = canvasElement.querySelectorAll("[data-slot=kit-code-block]");
        expect(blocks).toHaveLength(2);
        for (const block of blocks) {
          expect(block.querySelector("[style*='--shiki']")).not.toBeNull();
        }
      },
      { timeout: 10000 },
    );
  },
});

export const ComAcoes = meta.story({
  name: "Com ações",
  parameters: {
    docs: {
      description: {
        story:
          "`actions` entra antes do botão de copiar: aqui, baixar a fatura. Use botões só de ícone com `aria-label`, no tamanho do copiar. Com título, o código se chama pelo título no leitor de tela.",
      },
    },
  },
  args: { title: "fatura-FT-2026-1187.json", language: "json", code: invoiceSample },
  render: (args) => (
    <CodeBlock
      {...args}
      actions={
        <Button
          variant="text"
          size="icon"
          aria-label="Baixar fatura-FT-2026-1187.json"
          onClick={fn()}
          className="size-6 pointer-coarse:size-11"
        >
          <DownloadIcon aria-hidden className="size-3" />
        </Button>
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "fatura-FT-2026-1187.json" }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: "Baixar fatura-FT-2026-1187.json" }),
    ).toBeInTheDocument();
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`header`, `title`, `actions`, `copy`, `content` e `line`, listadas em `codeBlockParts`), somadas às do kit: aqui o cabeçalho ganha fundo e fio, o título longo vira monoespaçado e trunca, o botão de copiar fica sempre contornado e as linhas ficam mais altas. A raiz segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `CodeBlock`), e as classes de cada nível somam; no conflito, vence a da instância. O contraste das classes do consumidor é responsabilidade dele. Sem breakpoint de largura: o título trunca e o código rola na horizontal.",
      },
    },
  },
  args: {
    title: "pedidos/PC-2026-0911/alteracoes-de-entrega-e-itens-solicitadas-pelo-cliente.diff",
    language: "diff",
    lineNumbers: true,
    code: orderDiff,
    className: "border-primary/40",
    classNames: {
      header: "border-b border-border bg-muted pb-3",
      title: "font-mono",
      copy: "ring-1 ring-border",
      line: "py-0.5",
    },
  },
});
