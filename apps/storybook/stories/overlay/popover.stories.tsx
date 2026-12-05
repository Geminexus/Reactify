import { useState } from "react";
import { FilterIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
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

const tagColors = [
  { id: "coral", label: "Coral", swatch: "bg-chart-1" },
  { id: "graphite", label: "Grafite", swatch: "bg-chart-2" },
  { id: "mustard", label: "Mostarda", swatch: "bg-chart-3" },
  { id: "pink", label: "Rosa", swatch: "bg-chart-4" },
  { id: "green", label: "Verde", swatch: "bg-chart-5" },
];

type TagColor = (typeof tagColors)[number];

// A paleta guarda a escolha em rascunho: só o Aplicar a confirma.
function ColorPalette(props: {
  value: TagColor | undefined;
  onApply: (color: TagColor | undefined) => void;
}) {
  const [draft, setDraft] = useState(props.value?.id);
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label="Cores" className="grid grid-cols-5 gap-2">
        {tagColors.map((color) => (
          <label key={color.id} className="relative grid place-items-center">
            <input
              type="radio"
              name="tag-color"
              value={color.id}
              checked={draft === color.id}
              onChange={() => setDraft(color.id)}
              aria-label={color.label}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={`size-8 rounded-full ring-offset-2 ring-offset-popover peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:focus-outline ${color.swatch}`}
            />
          </label>
        ))}
      </div>
      <div className="flex justify-end gap-2 border-t border-border pt-3">
        <Button variant="text" color="neutral" size="sm" onClick={() => props.onApply(undefined)}>
          Limpar
        </Button>
        <Button
          variant="flat"
          color="primary"
          size="sm"
          onClick={() => props.onApply(tagColors.find((color) => color.id === draft))}
        >
          Aplicar
        </Button>
      </div>
    </div>
  );
}

function TagColorPicker() {
  const [color, setColor] = useState<TagColor | undefined>(tagColors[3]);
  return (
    <Popover
      label="Cor da etiqueta"
      className="w-auto"
      trigger={
        <Button variant="outlined" color="neutral">
          <span
            aria-hidden
            className={`size-4 rounded-full ${color ? color.swatch : "border border-dashed border-muted-foreground"}`}
          />
          {color ? `Etiqueta: ${color.label}` : "Etiqueta sem cor"}
        </Button>
      }
    >
      {({ close }) => (
        <ColorPalette
          value={color}
          onApply={(next) => {
            setColor(next);
            close();
          }}
        />
      )}
    </Popover>
  );
}

export const SemTitulo = meta.story({
  name: "Sem título",
  parameters: {
    docs: {
      description: {
        story:
          "Uma paleta de cores para a etiqueta de um pedido: o conteúdo já se explica, então o painel não tem cabeçalho e o `label` dá o nome lido pelo leitor de tela. O Aplicar confirma a cor e fecha; o Limpar tira a cor e fecha.",
      },
    },
  },
  render: () => (
    <div className="p-4">
      <TagColorPicker />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Etiqueta: Rosa" }));
    const popup = await body.findByRole("dialog", { name: "Cor da etiqueta" });
    await userEvent.click(within(popup).getByRole("radio", { name: "Verde" }));
    await userEvent.click(within(popup).getByRole("button", { name: "Aplicar" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Etiqueta: Verde" })).toBeInTheDocument();
  },
});

export const AbrirNoHover = meta.story({
  name: "Abrir no hover",
  parameters: {
    docs: {
      description: {
        story:
          "`openOnHover` abre o resumo do cliente ao passar o mouse no nome, com o atraso do `Tooltip`; o clique continua abrindo, e no toque só ele vale.",
      },
    },
  },
  args: {
    title: "Mercado Central",
    description: "Cliente desde março de 2021",
    openOnHover: true,
  },
  render: (args) => (
    <div className="p-4 text-ui">
      Pedido #4821 de{" "}
      <Popover
        {...args}
        trigger={
          <Button variant="plain" color="primary">
            Mercado Central
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-ui">
          <dt>
            <MailIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">E-mail</span>
          </dt>
          <dd className="[overflow-wrap:anywhere]">compras@mcentral.com.br</dd>
          <dt>
            <PhoneIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Telefone</span>
          </dt>
          <dd className="tabular-nums">(62) 3200-1234</dd>
          <dt>
            <MapPinIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Endereço</span>
          </dt>
          <dd>Rua 7, 120, Setor Central, Goiânia</dd>
        </dl>
      </Popover>
    </div>
  ),
});

const shipments = [
  { id: "ENT-1032", items: "3 caixas de café em grãos", status: "Entregue em 02/12" },
  { id: "ENT-1033", items: "1 moedor elétrico", status: "Em trânsito, previsão 06/12" },
  { id: "ENT-1034", items: "12 filtros de papel e 2 jarras de vidro", status: "Aguardando coleta" },
];

export const Largo = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "A largura vai no `className`: `w-96` troca o `w-72` do kit, para conteúdo que pede mais espaço (aqui, as entregas de um pedido). Em tela estreita, o painel não passa da largura da tela.",
      },
    },
  },
  args: {
    title: "Entregas do pedido #4821",
    description: "O pedido saiu em três volumes.",
    className: "w-96",
  },
  render: (args) => (
    <div className="p-4">
      <Popover
        {...args}
        trigger={
          <Button variant="outlined" color="neutral">
            Ver entregas
          </Button>
        }
      >
        <ul className="flex flex-col divide-y divide-border">
          {shipments.map((shipment) => (
            <li key={shipment.id} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
              <span className="flex justify-between gap-3 text-ui">
                <span>{shipment.items}</span>
                <span className="font-mono text-meta text-muted-foreground">{shipment.id}</span>
              </span>
              <span className="text-meta text-muted-foreground">{shipment.status}</span>
            </li>
          ))}
        </ul>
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
