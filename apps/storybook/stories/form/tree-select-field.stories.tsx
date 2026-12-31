import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { TreeSelectField } from "@geminexus/reactify/components/form/fields/tree-select-field";
import type { TreeViewItem } from "@geminexus/reactify/components/data/tree-view/tree-view";
import preview from "../../.storybook/preview";

const departments: TreeViewItem[] = [
  {
    id: "vendas",
    label: "Vendas",
    children: [
      { id: "varejo", label: "Varejo" },
      { id: "atacado", label: "Atacado" },
      { id: "marketplaces", label: "Marketplaces" },
    ],
  },
  {
    id: "operacoes",
    label: "Operações",
    children: [
      {
        id: "estoque",
        label: "Estoque",
        children: [
          { id: "recebimento", label: "Recebimento" },
          { id: "separacao", label: "Separação de pedidos" },
        ],
      },
      { id: "entregas", label: "Entregas" },
    ],
  },
  {
    id: "financeiro",
    label: "Financeiro",
    children: [
      { id: "faturamento", label: "Faturamento" },
      { id: "cobranca", label: "Cobrança", disabled: "Sem equipe neste mês." },
    ],
  },
  { id: "atendimento", label: "Atendimento ao cliente" },
];

const meta = preview.meta({
  title: "Formulário/Campos/Árvore",
  component: TreeSelectField,
  decorators: [
    (Story) => (
      // Largura fixa: o quadro centrado da bancada encolheria o campo ao conteúdo.
      <div className="w-80 max-w-full">
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Departamento",
    items: departments,
    hint: "Quem responde pelas entregas atrasadas.",
    multiple: false,
    leafOnly: false,
    searchable: false,
    clearable: true,
    required: false,
    readonly: false,
    disabled: false,
    loading: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "Rótulo do campo." },
    items: { control: "object", description: "Os nós, no formato da `TreeView`." },
    hint: { control: "text", description: "Ajuda sob o campo." },
    placeholder: { control: "text", description: "O texto do gatilho sem escolha." },
    multiple: { control: "boolean", description: "Várias escolhas, com caixa por nó." },
    leafOnly: { control: "boolean", description: "Só as folhas são valor." },
    searchable: { control: "boolean", description: "Busca no topo do painel." },
    maxLabels: {
      control: "number",
      description: "Com `multiple`, rótulos no gatilho antes do “+N”.",
      table: { defaultValue: { summary: "2" } },
    },
    clearable: { control: "boolean", description: "Botão “Limpar” na moldura." },
    variant: {
      control: "inline-radio",
      options: ["outlined", "filled", "underlined"],
      description: "Estilo da moldura.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura da moldura.",
    },
    required: { control: "boolean", description: "Marca do rótulo e `aria-required`." },
    readonly: { control: "boolean", description: "Valor à vista, sem abrir o painel." },
    disabled: { control: "boolean", description: "Esmaece e sai do Tab." },
    loading: { control: "boolean", description: "Traço na borda enquanto os itens chegam." },
    error: { control: "text", description: "Erro à vista." },
    onChange: { description: "Recebe o id do nó ou a lista dos ids." },
  },
  parameters: {
    docs: {
      description: {
        component: "A escolha numa hierarquia: o gatilho abre a `TreeView` do kit num painel.",
      },
    },
  },
});

export const Playground = meta.story({});

export const EscolherPeloTeclado = meta.story({
  name: "Escolher pelo teclado",
  parameters: {
    docs: {
      description: {
        story: "↓ abre o painel, → abre o nó, Enter escolhe e o foco volta ao gatilho.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // O painel vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("combobox", { name: "Departamento" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const tree = await body.findByRole("tree", { name: "Departamento" });
    await waitFor(() =>
      expect(within(tree).getByRole("treeitem", { name: "Vendas" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowRight}{ArrowDown}{Enter}");
    await expect(args.onChange).toHaveBeenLastCalledWith("varejo");
    await waitFor(() => expect(body.queryByRole("tree")).not.toBeInTheDocument());
    await expect(trigger).toHaveTextContent("Varejo");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

export const Multiplo = meta.story({
  name: "Múltiplo",
  parameters: {
    docs: {
      description: {
        story:
          "Caixa por nó: marcar o pai marca os filhos, e o gatilho mostra o pai no lugar deles.",
      },
    },
  },
  args: { multiple: true, defaultValue: ["recebimento"], hint: "Quem recebe o aviso." },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("combobox", { name: "Departamento" });
    await expect(trigger).toHaveTextContent("Recebimento");
    await userEvent.click(trigger);
    const tree = await body.findByRole("tree", { name: "Departamento" });
    // O pai de quem está marcado abre sozinho e fica em traço.
    const stock = within(tree).getByRole("treeitem", { name: "Estoque" });
    await expect(stock).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(stock);
    await expect(args.onChange).toHaveBeenLastCalledWith(["estoque", "recebimento", "separacao"]);
    await expect(trigger).toHaveTextContent("Estoque");
    // O painel segue aberto para a próxima escolha.
    await expect(tree).toBeVisible();
  },
});

export const ComBuscaESoFolhas = meta.story({
  name: "Com busca e só folhas",
  parameters: {
    docs: {
      description: {
        story: "`searchable` filtra a árvore; com `leafOnly`, a linha do pai só abre e fecha.",
      },
    },
  },
  args: { searchable: true, leafOnly: true, placeholder: "Escolha o setor" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("combobox", { name: "Departamento" }));
    const search = await body.findByRole("searchbox", { name: "Buscar" });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.type(search, "fatura");
    const tree = body.getByRole("tree", { name: "Departamento" });
    await expect(within(tree).getAllByRole("treeitem")).toHaveLength(2);
    await userEvent.click(within(tree).getByRole("treeitem", { name: "Financeiro" }));
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.click(within(tree).getByRole("treeitem", { name: "Faturamento" }));
    await expect(args.onChange).toHaveBeenLastCalledWith("faturamento");
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Em 390, o painel tem a largura do gatilho e a árvore rola dentro dele.",
      },
    },
  },
  args: { multiple: true, defaultValue: ["varejo", "atacado", "recebimento", "faturamento"] },
  decorators: [
    (Story) => (
      <div className="w-full">
        <Story />
      </div>
    ),
  ],
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` no gatilho e no painel; a árvore, pelo `slotProps.tree`.",
      },
    },
  },
  args: {
    defaultValue: "separacao",
    classNames: {
      control: "font-medium",
      popup: "rounded-xl",
    },
    slotProps: { tree: { guides: true, classNames: { label: "text-primary-outline" } } },
  },
});
