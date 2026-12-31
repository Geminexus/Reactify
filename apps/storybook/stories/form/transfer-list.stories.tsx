import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  TransferList,
  type TransferListItem,
} from "@geminexus/reactify/components/form/transfer-list/transfer-list";
import preview from "../../.storybook/preview";

const columns: TransferListItem[] = [
  { id: "numero", label: "Número" },
  { id: "cliente", label: "Cliente" },
  { id: "data", label: "Data do pedido" },
  { id: "total", label: "Total", description: "Com frete e descontos" },
  { id: "pagamento", label: "Forma de pagamento" },
  { id: "entrega", label: "Previsão de entrega" },
  { id: "transportadora", label: "Transportadora" },
  { id: "status", label: "Situação", disabled: "Sempre à vista na tabela" },
];

const meta = preview.meta({
  title: "Formulário/TransferList",
  component: TransferList,
  args: {
    items: columns,
    defaultValue: ["status", "numero", "cliente"],
    searchable: false,
    reorderable: false,
    readonly: false,
    disabled: false,
    loading: false,
    onValueChange: fn(),
  },
  argTypes: {
    items: { control: "object", description: "Todos os itens: `id`, `label`, `description`…" },
    value: { control: false, description: "Os ids escolhidos, na ordem (controlado)." },
    defaultValue: { control: "object", description: "Os ids escolhidos de início." },
    onValueChange: { description: "Recebe os ids escolhidos a cada mudança." },
    name: { control: "text", description: "O nome no formulário nativo." },
    titles: { control: "object", description: "Os títulos das duas listas." },
    emptyText: { control: "object", description: "O texto de cada lista vazia." },
    searchable: {
      control: "boolean",
      description: "Busca em cada lista.",
      table: { defaultValue: { summary: "false" } },
    },
    reorderable: {
      control: "boolean",
      description: "Ordenar os escolhidos pela alça.",
      table: { defaultValue: { summary: "false" } },
    },
    max: { control: "number", description: "O máximo de escolhidos." },
    readonly: { control: "boolean", description: "Só leitura." },
    disabled: { control: "boolean", description: "Bloqueia a peça inteira." },
    loading: { control: "boolean", description: "Os itens ainda não chegaram." },
  },
  parameters: {
    // A peça é um contêiner (`@container`): no palco centrado ela ficaria sem largura.
    layout: "padded",
    docs: {
      description: {
        component:
          "A lista de transferência: duas listas, o que dá para escolher e o que foi escolhido, e mover itens entre elas.",
      },
    },
  },
});

export const Playground = meta.story({});

export const Mover = meta.story({
  name: "Marcar e mover",
  parameters: {
    docs: {
      description: {
        story: "Marcar pela caixa e mover pelo botão; Enter move a linha em foco.",
      },
    },
  },
  // O crítico: o botão move os marcados e o Enter move a linha, com o foco na vizinha.
  play: async ({ canvas, canvasElement, args }) => {
    const available = within(canvas.getByRole("group", { name: "Disponíveis" }));
    const chosen = () => within(canvas.getByRole("group", { name: "Escolhidos" }));
    // A lista dos disponíveis rola (cinco linhas em 16rem), e a caixa que rola
    // não vira parada de Tab: a linha em foco é a única da lista.
    const viewport = canvasElement.querySelector<HTMLElement>(
      '[data-side="available"] [data-slot="transfer-list-list"]',
    );
    await waitFor(() =>
      expect(viewport?.scrollHeight).toBeGreaterThan(viewport?.clientHeight ?? 0),
    );
    await expect(viewport).toHaveAttribute("tabindex", "-1");
    await userEvent.click(available.getByRole("checkbox", { name: "Total" }));
    await userEvent.click(
      canvas.getByRole("button", { name: "Mover os marcados para Escolhidos" }),
    );
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(["status", "numero", "cliente", "total"]),
    );
    await expect(chosen().getByRole("checkbox", { name: "Total" })).toBeVisible();
    available.getByRole("checkbox", { name: "Data do pedido" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(chosen().getByRole("checkbox", { name: "Data do pedido" })).toBeVisible();
    await expect(available.getByRole("checkbox", { name: "Forma de pagamento" })).toHaveFocus();
  },
});

export const BuscaEOrdem = meta.story({
  name: "Busca, ordem e limite",
  parameters: {
    docs: {
      description: {
        story: "`searchable`, `reorderable` (a alça nos escolhidos) e `max` juntos.",
      },
    },
  },
  args: {
    searchable: true,
    reorderable: true,
    max: 5,
    titles: { available: "Colunas ocultas", chosen: "Colunas à vista" },
  },
});

export const Estados = meta.story({
  name: "Vazio, só leitura e carregando",
  render: (args) => (
    <div className="flex flex-col gap-6">
      <TransferList {...args} defaultValue={[]} emptyText={{ chosen: "Nenhuma coluna à vista." }} />
      {/* Títulos próprios: cada lista que rola é uma região, e o nome não se repete na página. */}
      <TransferList
        {...args}
        readonly
        titles={{ available: "Colunas ocultas", chosen: "Colunas à vista" }}
      />
      <TransferList
        {...args}
        items={[]}
        defaultValue={[]}
        loading
        titles={{ available: "Produtos", chosen: "Na promoção" }}
      />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` na caixa, no título e nos botões, e a altura das listas.",
      },
    },
  },
  args: {
    className: "[--transfer-list-height:12rem]",
    classNames: {
      pane: "rounded-xl bg-card",
      title: "text-primary-outline",
      controls: "gap-4",
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Sem largura para as duas (menos de 640px de contêiner), as listas empilham e os botões viram uma fileira entre elas, com as setas para baixo e para cima.",
      },
    },
  },
  args: { searchable: true },
});
