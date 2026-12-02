import { fn } from "storybook/test";
import { DownloadIcon, PencilIcon, PlusIcon } from "lucide-react";

import { Section } from "./section";
import { Button } from "../../actions/button/button";
import preview from "../../../../.storybook/preview";

const meta = preview.meta({
  title: "Cascas/Section",
  component: Section,
  args: {
    title: "Endereços de entrega",
    description: "Onde o cliente recebe os pedidos.",
    variant: "plain",
    actions: [{ id: "edit", label: "Editar endereços", icon: <PencilIcon />, onSelect: fn() }],
    children: (
      <ul className="flex flex-col gap-1 text-body">
        <li>Matriz · Rua das Palmeiras, 120 · Goiânia (GO)</li>
        <li>Filial · Avenida Brasil, 2.300 · Anápolis (GO)</li>
      </ul>
    ),
  },
  argTypes: {
    title: { control: "text", description: "Título da seção." },
    description: { control: "text", description: "Uma frase sobre a seção." },
    actions: { control: "object", description: "Ações alinhadas ao título." },
    variant: {
      control: "inline-radio",
      options: ["plain", "card"],
      description: "`plain` separa por fio; `card` é o quadro.",
      table: { defaultValue: { summary: "plain" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3],
      description: "Nível do título.",
      table: { defaultValue: { summary: "2" } },
    },
    children: { control: false, description: "Conteúdo." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Bloco com título dentro de uma página; \`card\` é o quadro com fio.

**Responsividade**
- Abaixo de 640px de tela (\`sm\`), o cabeçalho empilha: título e descrição em cima, ações embaixo. A partir de 640px, as ações ficam à direita do título.
- No \`card\`, o quadro ganha 20px de respiro a partir de 768px (\`md\`).

**Quando usar**
- \`plain\` para dividir uma página longa em blocos.
- \`card\` para agrupar um resumo ou um formulário na lateral.

**Quando não usar**
- \`card\` dentro de \`card\`: cartão aninhado confunde a hierarquia.
- Como estrutura de página inteira feita de cartões iguais: use lista ou tabela.`,
      },
    },
  },
});

export const Playground = meta.story();

export const Quadro = meta.story({ name: "Quadro", args: { variant: "card" } });

export const Empilhadas = meta.story({
  name: "Seções empilhadas",
  parameters: {
    docs: {
      description: {
        story:
          "Uma página de cadastro dividida em blocos: cada seção com o próprio título, descrição e ações, separadas por fio.",
      },
    },
  },
  render: () => (
    <div className="flex max-w-2xl flex-col gap-5">
      <Section
        title="Dados do produto"
        description="Nome, código e categoria que aparecem no catálogo."
        actions={[{ id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() }]}
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ui">
          <dt className="text-muted-foreground">Nome</dt>
          <dd>Caneca de cerâmica 350 ml</dd>
          <dt className="text-muted-foreground">SKU</dt>
          <dd className="font-mono">CAN-350</dd>
          <dt className="text-muted-foreground">Categoria</dt>
          <dd>Cozinha · Canecas e xícaras</dd>
        </dl>
      </Section>
      <Section
        title="Preço e estoque"
        description="Atualizados a cada venda."
        actions={[
          { id: "export", label: "Exportar histórico", icon: <DownloadIcon />, onSelect: fn() },
          { id: "restock", label: "Repor estoque", icon: <PlusIcon />, onSelect: fn() },
        ]}
      >
        <p className="text-body">R$ 39,90 · 214 unidades em 2 depósitos</p>
      </Section>
      <Section title="Fornecedores" description="Nenhum fornecedor vinculado a este produto.">
        <Button variant="outlined" color="neutral" prependIcon={<PlusIcon />}>
          Vincular fornecedor
        </Button>
      </Section>
    </div>
  ),
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    title:
      "Integração com os sistemas financeiros das filiais da região Centro-Oeste e conciliação dos extratos",
    variant: "card",
  },
  render: (args) => (
    <div className="w-80">
      <Section {...args} />
    </div>
  ),
});

export const Celular = meta.story({
  tags: ["new"],
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Abre na largura do celular (390px): abaixo de 640px (`sm`) o cabeçalho empilha, com as ações embaixo do título, e o quadro fica com 16px de respiro (20px a partir de 768px). Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  args: {
    variant: "card",
    title: "Itens do pedido 1042",
    description: "Produtos, quantidades e o total antes do frete.",
    actions: [
      { id: "add", label: "Adicionar item", icon: <PlusIcon />, onSelect: fn() },
      { id: "export", label: "Exportar", icon: <DownloadIcon />, onSelect: fn() },
    ],
  },
});
