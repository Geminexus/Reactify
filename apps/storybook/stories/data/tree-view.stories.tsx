import { expect, userEvent, waitFor } from "storybook/test";

import {
  TreeView,
  type TreeViewItem,
} from "@geminexus/reactify/components/data/tree-view/tree-view";
import preview from "../../.storybook/preview";

const categories: TreeViewItem[] = [
  {
    id: "bebidas",
    label: "Bebidas",
    meta: "36",
    children: [
      { id: "cafes", label: "Cafés", meta: "21" },
      { id: "chas", label: "Chás e infusões", meta: "15" },
    ],
  },
  {
    id: "limpeza",
    label: "Limpeza",
    meta: "31",
    children: [
      { id: "roupas", label: "Cuidado com as roupas", meta: "13" },
      { id: "casa", label: "Casa e superfícies", meta: "18" },
    ],
  },
  { id: "sazonais", label: "Sazonais", meta: "0", disabled: "Categoria sem produtos." },
];

const meta = preview.meta({
  title: "Dados/TreeView",
  component: TreeView,
  args: {
    label: "Categorias de produto",
    items: categories,
    selection: "none",
    guides: false,
    loading: false,
    query: "",
  },
  argTypes: {
    items: { control: "object", description: "Os nós da raiz, cada um com os `children`." },
    label: { control: "text", description: "Nome acessível da árvore." },
    selection: {
      control: "inline-radio",
      options: ["none", "single", "multiple", "checkbox"],
      description: "O que a árvore seleciona.",
      table: { defaultValue: { summary: '"none"' } },
    },
    expandOn: {
      control: "inline-radio",
      options: ["row", "toggle"],
      description: "O que abre o nó: a linha inteira ou só a seta.",
    },
    guides: { control: "boolean", description: "Linhas que ligam os filhos ao pai." },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "A altura das linhas.",
    },
    query: { control: "text", description: "O termo da busca: filtra e destaca." },
    loading: { control: "boolean", description: "Esqueleto no lugar dos itens." },
    defaultExpanded: { control: "object", description: 'Os nós abertos no início, ou `"all"`.' },
    expanded: { control: false, description: "Os nós abertos (controlado)." },
    value: { control: false, description: "Os nós escolhidos (controlado)." },
    defaultValue: { control: false, description: "Os nós escolhidos no início." },
    loadChildren: { control: false, description: "Busca os filhos na primeira abertura." },
    renderItem: { control: false, description: "Desenha o conteúdo do nome." },
    itemIcon: { control: false, description: "O ícone do nó, pelo estado." },
    itemMeta: { control: false, description: "O fim da linha do nó." },
    onItemClick: { action: "itemClick", description: "Nó ativado." },
    onExpandedChange: { action: "expandedChange", description: "Nós abertos mudaram." },
    onValueChange: { action: "valueChange", description: "Seleção mudou." },
    empty: { control: false, description: "O que mostrar sem itens." },
    classNames: { control: false, description: "Classes por parte." },
    slots: { control: false, description: "Conteúdo da seta e do vazio da busca." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Árvore de itens aninhados: abre e fecha, seleciona, busca filhos sob demanda e filtra.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-80 max-w-full">
        <Story />
      </div>
    ),
  ],
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    const drinks = canvas.getByRole("treeitem", { name: /Bebidas/ });
    await expect(drinks).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(drinks);
    await expect(canvas.getByRole("treeitem", { name: /Cafés/ })).toBeVisible();
    // O desabilitado diz o porquê no nome da linha.
    await expect(canvas.getByRole("treeitem", { name: /Sazonais/ })).toHaveAccessibleName(
      /Categoria sem produtos/,
    );
  },
});

// A Região Norte falha na primeira tentativa.
let attempts = 0;
async function loadRoutes(region: TreeViewItem): Promise<TreeViewItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  if (region.id === "norte" && (attempts += 1) === 1) throw new Error("Failed to fetch");
  return [{ id: `${region.id}-capital`, label: "Capital e região", meta: "12 entregas" }];
}

export const Estados = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Caixa com pai em traço e linhas-guia; filhos sob demanda com falha e nova tentativa; busca; carregando.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <TreeView
        label="Permissões"
        selection="checkbox"
        guides
        defaultExpanded="all"
        defaultValue={["cafes"]}
        items={categories}
      />
      <TreeView
        label="Rotas de entrega"
        items={[{ id: "norte", label: "Região Norte", hasChildren: true }]}
        loadChildren={loadRoutes}
      />
      <TreeView label="Busca de categorias" items={categories} query="cha" />
      <TreeView label="Categorias carregando" items={[]} loading />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("treeitem", { name: /Bebidas/ })[0]).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
    const region = canvas.getByRole("treeitem", { name: /Região Norte/ });
    await userEvent.click(region);
    await waitFor(() => expect(region).toHaveAttribute("data-load-error"));
    await userEvent.click(region);
    await expect(await canvas.findByRole("treeitem", { name: /Capital e região/ })).toBeVisible();
  },
});

export const Celular = meta.story({
  name: "Celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { defaultExpanded: "all", selection: "single", defaultValue: "cafes" },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: { story: "`classNames` na linha e no fim da linha, e a seta trocada por slot." },
    },
  },
  args: {
    defaultExpanded: ["bebidas"],
    classNames: { row: "rounded-full", meta: "font-mono text-primary" },
    slots: { toggle: ({ expanded }) => <span className="font-mono">{expanded ? "−" : "+"}</span> },
  },
});
