import { expect, waitFor, within } from "storybook/test";

import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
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
        component: "Código com destaque de sintaxe (carregado sob demanda) e botão de copiar.",
      },
    },
  },
});

export const Playground = meta.story();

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
          "A mesma fatura no tema padrão e num tema próprio; o a11y mede o contraste das cores.",
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-4">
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
        const blocks = within(canvasElement).getAllByRole("group", { name: "fatura.json" });
        expect(blocks).toHaveLength(2);
        for (const block of blocks) {
          expect(block.querySelector("[style*='--shiki']")).not.toBeNull();
        }
      },
      { timeout: 10000 },
    );
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` em `header`, `title`, `copy` e `line`; o título longo trunca e o código rola.",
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
