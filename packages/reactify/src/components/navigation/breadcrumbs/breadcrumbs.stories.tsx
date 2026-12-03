import { Breadcrumbs } from "./breadcrumbs";
import preview from "../../../../.storybook/preview";

const longTrail = [
  { label: "Início", href: "#inicio" },
  { label: "Projetos", href: "#projetos" },
  { label: "Reforma e ampliação da loja do centro histórico", href: "#projetos/12" },
  { label: "Documentos", href: "#projetos/12/documentos" },
  { label: "Contratos com fornecedores", href: "#projetos/12/documentos/contratos" },
  { label: "Contrato de fornecimento de mobiliário sob medida com cláusula de reajuste anual" },
];

const meta = preview.meta({
  title: "Navegação/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: [
      { label: "Clientes", href: "#clientes" },
      { label: "Mercado Central", href: "#clientes/1" },
      { label: "Pedido PED-1042" },
    ],
  },
  argTypes: {
    items: {
      control: "object",
      description: "Itens com `label` e `href` pronto; o último é a página atual.",
    },
    className: { control: false, description: "Classes da raiz (o `nav`)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `list`, `item`, `link`, `current` e `separator` (`breadcrumbsParts`). Ver a story Customizado.",
    },
  },
  parameters: {
    // A trilha fica no topo da página, na largura do conteúdo: o quadro
    // centralizado encolheria até o texto inteiro da página atual.
    layout: "padded",
    docs: {
      description: {
        component: `Trilha até a página atual, a partir de links prontos.

**Responsividade**
- A trilha quebra linha quando não cabe; nenhum item some.
- Cada item com link corta em 192px, com reticências; a página atual não tem teto e só corta quando não cabe na linha. A linha é a largura do contêiner: num pai que encolhe até o conteúdo (flex sem largura definida), dê largura à trilha (\`w-full\`). O nome inteiro abre num tooltip no mouse e no foco.
- Abaixo de 640px de tela (\`sm\`), 6px entre item e separador; a partir de 640px, 8px.

**Quando usar**
- Hierarquia de dois ou mais níveis (cliente, pedido; projeto, documento).

**Quando não usar**
- Em página de primeiro nível: não há para onde voltar.`,
      },
    },
  },
});

export const Playground = meta.story();

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    items: [
      { label: "Fornecedores", href: "#fornecedores" },
      {
        label: "Distribuidora de notas fiscais eletrônicas de fornecedores internacionais",
        href: "#a",
      },
      { label: "Fatura de segunda-feira com revisão manual das divergências encontradas" },
    ],
  },
});

export const TrilhaLonga = meta.story({
  name: "Trilha longa",
  parameters: {
    docs: {
      description: {
        story:
          "Seis níveis com nomes longos: cada link corta com reticências, a trilha quebra linha em vez de rolar e a página atual ocupa a própria linha, cortando só quando não cabe nela.",
      },
    },
  },
  args: { items: longTrail },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`list`, `item`, `link`, `current` e `separator`, em `breadcrumbsParts`), somadas às do kit: aqui os links ganham sublinhado, a página atual vira negrito e o separador fica mais apagado. A raiz (o `nav`) segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Breadcrumbs`); no conflito, vence a da instância. O espaço entre itens muda em 640px (`sm`): para vencê-lo, use a mesma variante (`sm:gap-4`). O contraste das classes trocadas é de quem as passa.",
      },
    },
  },
  args: {
    className: "rounded-md border border-border px-3 py-2",
    classNames: {
      list: "sm:gap-4",
      link: "underline underline-offset-4",
      current: "font-semibold",
      separator: "opacity-50",
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { items: longTrail },
});
