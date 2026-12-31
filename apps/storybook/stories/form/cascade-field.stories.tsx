import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import type { CascadeOption } from "@geminexus/reactify/components/form/field-types";
import { CascadeField } from "@geminexus/reactify/components/form/fields/cascade-field";
import preview from "../../.storybook/preview";

const catalog: CascadeOption[] = [
  {
    value: "bebidas",
    label: "Bebidas",
    children: [
      {
        value: "cafes",
        label: "Cafés",
        children: [
          { value: "graos", label: "Em grãos" },
          { value: "moido", label: "Torrado e moído" },
          { value: "capsulas", label: "Cápsulas", disabled: "Sem fornecedor ativo" },
        ],
      },
      {
        value: "chas",
        label: "Chás e infusões",
        children: [
          { value: "saches", label: "Em sachês" },
          { value: "granel", label: "A granel" },
        ],
      },
      { value: "sucos", label: "Sucos e néctares" },
    ],
  },
  {
    value: "mercearia",
    label: "Mercearia",
    children: [
      { value: "massas", label: "Massas" },
      { value: "conservas", label: "Conservas e enlatados" },
    ],
  },
  { value: "sazonais", label: "Sazonais", description: "Entram no catálogo em dezembro." },
];

const states: CascadeOption[] = [
  { value: "PE", label: "Pernambuco", hasChildren: true },
  { value: "PB", label: "Paraíba", hasChildren: true },
];

const cities: Record<string, CascadeOption[]> = {
  PE: [
    { value: "recife", label: "Recife" },
    { value: "olinda", label: "Olinda" },
  ],
  PB: [{ value: "joao-pessoa", label: "João Pessoa" }],
};

const listCities = (option: CascadeOption) =>
  new Promise<CascadeOption[]>((resolve) => {
    setTimeout(() => resolve(cities[String(option.value)] ?? []), 300);
  });

const meta = preview.meta({
  title: "Formulário/Campos/Cascata",
  component: CascadeField,
  decorators: [
    (Story) => (
      <div className="w-full max-w-xs">
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Categoria do produto",
    options: catalog,
    hint: "Define a prateleira do produto na loja.",
    clearable: true,
    changeOnSelect: false,
    separator: " / ",
    readonly: false,
    disabled: false,
    required: false,
    loading: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "O rótulo do campo." },
    options: { control: "object", description: "A árvore de opções (`CascadeOption`)." },
    hint: { control: "text", description: "Texto de apoio sob o campo." },
    placeholder: { control: "text", description: "O texto do gatilho sem escolha." },
    separator: {
      control: "text",
      description: "O que separa os rótulos do caminho no gatilho.",
      table: { defaultValue: { summary: '" / "' } },
    },
    changeOnSelect: {
      control: "boolean",
      description: "Aceita um nível intermediário como valor.",
      table: { defaultValue: { summary: "false" } },
    },
    clearable: { control: "boolean", description: "Botão Limpar dentro da moldura." },
    readonly: { control: "boolean", description: "Valor à vista, sem edição." },
    disabled: { control: "boolean", description: "Campo fora de uso." },
    required: { control: "boolean", description: "Marca do rótulo e `aria-required`." },
    loading: { control: "boolean", description: "O traço na borda da moldura." },
    variant: {
      control: "inline-radio",
      options: ["outlined", "filled", "tonal", "solo", "underlined"],
      description: "O estilo da moldura.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "A altura da moldura.",
    },
    loadChildren: { control: false, description: "Busca os filhos sob demanda." },
    onChange: { description: "Recebe o caminho (`undefined` ao limpar)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "O campo `cascade`: um caminho numa hierarquia, com uma coluna por nível no painel.",
      },
    },
  },
});

export const Playground = meta.story({});

export const PeloTeclado = meta.story({
  name: "Pelo teclado",
  parameters: {
    docs: {
      description: {
        story:
          "As setas andam na coluna e entram nos níveis; Enter na folha grava o caminho, fecha o painel e devolve o foco ao gatilho.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // O painel vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("combobox", { name: "Categoria do produto" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(body.getByRole("treeitem", { name: "Bebidas" })).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(body.getByRole("treeitem", { name: "Cafés" })).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    await waitFor(() =>
      expect(body.getByRole("treeitem", { name: "Torrado e moído" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onChange).toHaveBeenCalledWith(["bebidas", "cafes", "moido"]);
    await waitFor(() => expect(body.queryByRole("tree")).not.toBeInTheDocument());
    // O gatilho é lido de novo: o texto que passa a cortar remonta o botão.
    const field = () => canvas.getByRole("combobox", { name: "Categoria do produto" });
    await expect(field()).toHaveTextContent("Bebidas / Cafés / Torrado e moído");
    await waitFor(() => expect(field()).toHaveFocus());
  },
});

export const ComValor = meta.story({
  name: "Com valor, aberto no caminho",
  parameters: {
    docs: {
      description: {
        story: "O painel abre nas colunas do caminho escolhido, com a ponta marcada.",
      },
    },
  },
  args: { defaultValue: ["bebidas", "chas", "granel"], defaultOpen: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const leaf = await body.findByRole("treeitem", { name: "A granel" });
    await expect(leaf).toHaveAttribute("aria-selected", "true");
    // A coluna da raiz e uma por nível aberto: dois grupos além dela.
    await expect(within(body.getByRole("tree")).getAllByRole("group")).toHaveLength(2);
  },
});

export const SobDemanda = meta.story({
  name: "Níveis sob demanda",
  parameters: {
    docs: {
      description: {
        story:
          "`loadChildren` busca o nível seguinte ao entrar na opção; com `changeOnSelect`, o estado inteiro já é valor.",
      },
    },
  },
  args: {
    label: "Região de entrega",
    options: states,
    loadChildren: listCities,
    changeOnSelect: true,
    hint: "O estado inteiro ou uma cidade.",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("combobox", { name: "Região de entrega" }));
    await userEvent.click(await body.findByRole("treeitem", { name: "Pernambuco" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(["PE"]);
    await userEvent.click(await body.findByRole("treeitem", { name: "Olinda" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(["PE", "olinda"]);
    await waitFor(() => expect(body.queryByRole("tree")).not.toBeInTheDocument());
  },
});

export const Celular = meta.story({
  name: "Celular: uma coluna por vez",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Abaixo do breakpoint de celular, o painel tem a largura do campo e mostra um nível por vez; "Voltar" sobe um nível.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("combobox", { name: "Categoria do produto" }));
    await userEvent.click(await body.findByRole("treeitem", { name: "Bebidas" }));
    await waitFor(() => expect(body.getByRole("treeitem", { name: "Cafés" })).toHaveFocus());
    // A coluna da raiz saiu: só o nível aberto fica à vista.
    await expect(body.queryByRole("treeitem", { name: "Mercearia" })).not.toBeInTheDocument();
    await userEvent.click(body.getByRole("button", { name: "Voltar" }));
    await waitFor(() => expect(body.getByRole("treeitem", { name: "Bebidas" })).toHaveFocus());
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no painel, na coluna e na opção." } },
  },
  args: {
    defaultValue: ["mercearia", "massas"],
    defaultOpen: true,
    classNames: {
      popup: "rounded-xl",
      column: "bg-muted/40",
      option: "rounded-full",
    },
  },
});
