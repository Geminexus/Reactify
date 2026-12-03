import { FilterIcon, MailIcon, PhoneIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { Checkbox } from "../../../primitives/checkbox";
import { Popover } from "./popover";
import preview from "../../../../../../apps/docs/.storybook/preview";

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
    title: { control: "text", description: "Título e nome acessível do painel." },
    description: { control: "text", description: "Frase de apoio opcional." },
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
    children: { control: false, description: "Conteúdo do painel." },
    open: { control: false, description: "Estado controlado opcional." },
    onOpenChange: { action: "onOpenChange" },
    className: { control: false, description: "Classes extras no painel (o popup)." },
    classNames: {
      control: false,
      description: "Classes por parte: `header`, `title` e `description` (`popoverParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Painel flutuante ancorado a um botão.

**Quando usar**
- Controles pequenos que não merecem uma página: filtros, ajustes rápidos.
- Um resumo de contexto (o contato de um cliente) sem sair da tela.

**Quando não usar**
- Para só um texto de ajuda: use \`Tooltip\`.
- Para tarefa com várias etapas: use \`Dialog\`.`,
      },
    },
  },
});

export const Playground = meta.story({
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
            <Button variant="text" color="neutral" size="sm">
              Limpar
            </Button>
            <Button variant="flat" color="primary" size="sm">
              Aplicar
            </Button>
          </div>
        </div>
      </Popover>
    </div>
  ),
});

export const CartaoDeContato = meta.story({
  name: "Cartão de contato",
  parameters: {
    docs: {
      description: {
        story:
          "Ancorado ao nome do responsável numa lista de pedidos: mostra o contato e oferece as ações mais comuns, sem abrir o cadastro.",
      },
    },
  },
  args: {
    title: "Ana Ribeiro",
    description: "Gerente de compras · Mercado Central",
  },
  render: (args) => (
    <div className="p-4">
      <Popover
        {...args}
        trigger={
          <Button variant="plain" color="neutral">
            Ana Ribeiro
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-ui">
          <dt>
            <MailIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">E-mail</span>
          </dt>
          <dd className="[overflow-wrap:anywhere]">ana.ribeiro@example.com</dd>
          <dt>
            <PhoneIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Telefone</span>
          </dt>
          <dd className="tabular-nums">(62) 3200-1234</dd>
        </dl>
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="outlined" color="neutral" size="sm">
            Ver pedidos
          </Button>
          <Button variant="flat" color="primary" size="sm">
            Enviar e-mail
          </Button>
        </div>
      </Popover>
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`header`, `title` e `description`, listadas em `popoverParts`), somadas às do kit: o cabeçalho ganha fio, o título fica em caixa alta e a descrição, menor. O painel segue no `className` (aqui, mais largo). As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Popover`); no conflito, vence a da instância.",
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
