import { FilterIcon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Checkbox } from "@geminexus/reactify/primitives/checkbox";
import { Popover } from "@geminexus/reactify/components/overlay/popover/popover";
import preview from "../../.storybook/preview";

const statuses = [
  { id: "pending", label: "Aguardando pagamento", count: 12, checked: true },
  { id: "picking", label: "Em separação", count: 8, checked: true },
  { id: "shipped", label: "Enviado", count: 31, checked: false },
  { id: "canceled", label: "Cancelado", count: 2, checked: false },
];

const meta = preview.meta({
  title: "Overlay/Popover",
  component: Popover,
  args: {
    title: "Filtrar pedidos",
    description: "Mostra só os pedidos nos estados marcados.",
    side: "bottom",
    align: "start",
    trigger: <span />,
  },
  argTypes: {
    title: {
      control: "text",
      description: "Título e nome acessível do painel. Sem título, não há cabeçalho.",
    },
    label: {
      control: "text",
      description: "Nome acessível sem `title` (uma paleta, um seletor).",
    },
    description: { control: "text", description: "Frase de apoio opcional." },
    offset: {
      control: { type: "number", min: 0, step: 2 },
      table: { defaultValue: { summary: "4" } },
      description: "Distância, em px, entre o botão e o painel.",
    },
    openOnHover: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Abre também ao passar o mouse, com o atraso do `Tooltip`.",
    },
    defaultOpen: {
      control: false,
      table: { defaultValue: { summary: "false" } },
      description: "Estado inicial sem `open` (lido só na montagem).",
    },
    side: {
      control: "inline-radio",
      options: ["top", "right", "bottom", "left"],
      table: { defaultValue: { summary: "bottom" } },
      description: "Lado preferido.",
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      table: { defaultValue: { summary: "start" } },
      description: "Alinhamento com o botão.",
    },
    trigger: { control: false, description: "Botão que abre o painel." },
    children: {
      control: false,
      description: "Conteúdo do painel; em função, recebe `{ close }`.",
    },
    open: { control: false, description: "Estado controlado opcional." },
    onOpenChange: { action: "onOpenChange" },
    className: {
      control: false,
      description: "Classes extras no painel (o popup), inclusive a largura (`w-96`).",
    },
    classNames: {
      control: false,
      description: "Classes por parte: `header`, `title` e `description` (`popoverParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Painel flutuante ancorado a um botão, com título opcional e conteúdo que fecha o painel.",
      },
    },
  },
});

export const Playground = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Sem estado no app: o botão abre, e o conteúdo em função recebe `{ close }`, que o Limpar e o Aplicar chamam para fechar.",
      },
    },
  },
  render: (args) => (
    <div className="p-4">
      <Popover
        {...args}
        trigger={
          <Button variant="outlined" color="neutral">
            <FilterIcon aria-hidden />
            Filtrar
          </Button>
        }
      >
        {({ close }) => (
          <div className="flex flex-col gap-3">
            <ul className="flex flex-col gap-2">
              {statuses.map((status) => (
                <li key={status.id}>
                  <label className="flex items-center gap-2 text-ui">
                    <Checkbox defaultChecked={status.checked} />
                    <span className="flex-1">{status.label}</span>
                    <span className="text-meta text-muted-foreground tabular-nums">
                      {status.count}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button variant="text" color="neutral" size="sm" onClick={close}>
                Limpar
              </Button>
              <Button variant="flat" color="primary" size="sm" onClick={close}>
                Aplicar
              </Button>
            </div>
          </div>
        )}
      </Popover>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Filtrar" }));
    const popup = await body.findByRole("dialog", { name: "Filtrar pedidos" });
    await userEvent.click(within(popup).getByRole("button", { name: "Aplicar" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "Classes nas partes (`popoverParts`) e a largura do painel no `className`.",
      },
    },
  },
  args: {
    title: "Estoque do produto",
    description: "Saldo por depósito, atualizado a cada hora.",
    className: "w-80",
    classNames: {
      header: "border-b border-border pb-3",
      title: "text-caption font-semibold tracking-wide uppercase",
      description: "text-caption",
    },
  },
  render: (args) => (
    <div className="p-4">
      <Popover
        {...args}
        trigger={
          <Button variant="outlined" color="neutral">
            Ver estoque
          </Button>
        }
      >
        <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-ui">
          <dt>Depósito central</dt>
          <dd className="tabular-nums">142</dd>
          <dt>Loja do centro</dt>
          <dd className="tabular-nums">18</dd>
          <dt>Loja do shopping</dt>
          <dd className="tabular-nums">0</dd>
        </dl>
      </Popover>
    </div>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  render: Playground.input.render,
});
