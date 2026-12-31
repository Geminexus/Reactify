import { PackageIcon, PlusIcon, TruckIcon, UserPlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Fab } from "@geminexus/reactify/components/actions/fab/fab";
import { ScrollArea } from "@geminexus/reactify/components/shell/scroll-area/scroll-area";
import preview from "../../.storybook/preview";

const onNewOrder = fn();

const actions = [
  { id: "pedido", label: "Novo pedido", icon: <PackageIcon aria-hidden />, onSelect: onNewOrder },
  { id: "cliente", label: "Novo cliente", icon: <UserPlusIcon aria-hidden />, onSelect: () => {} },
  {
    id: "entrega",
    label: "Agendar entrega",
    icon: <TruckIcon aria-hidden />,
    disabled: "Cadastre um endereço antes",
    onSelect: () => {},
  },
];

const orders = [
  ["Pedido 1042", "Mercearia Aurora, 3 itens"],
  ["Pedido 1041", "Padaria do Largo, 12 itens"],
  ["Pedido 1040", "Empório Central, 1 item"],
  ["Pedido 1039", "Mercado Bom Preço, 7 itens"],
  ["Pedido 1038", "Armazém São Jorge, 4 itens"],
  ["Pedido 1037", "Quitanda da Praça, 2 itens"],
];

// O painel em que o botão flutua nas stories: uma lista de pedidos que rola.
function OrdersPanel({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-96 w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background">
      <ScrollArea className="h-full" label="Pedidos do dia">
        <ul className="m-0 list-none divide-y divide-border p-0 pb-20">
          {orders.map(([title, detail]) => (
            <li key={title} className="flex flex-col gap-0.5 px-4 py-3">
              <span className="text-ui">{title}</span>
              <span className="text-meta text-muted-foreground">{detail}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
      {children}
    </div>
  );
}

const meta = preview.meta({
  title: "Ações/Fab",
  component: Fab,
  args: {
    icon: <PlusIcon aria-hidden />,
    label: "Novo pedido",
    extended: false,
    position: "bottom-end",
    anchor: "container",
    color: "primary",
    size: "md",
    draggable: false,
    backdrop: false,
    disabled: false,
    loading: false,
    onClick: fn(),
  },
  argTypes: {
    icon: { control: false, description: "O ícone do botão." },
    label: { control: "text", description: "O nome acessível e o texto com `extended`." },
    extended: {
      control: "boolean",
      description: "Mostra o rótulo ao lado do ícone; aceita valor por breakpoint.",
      table: { defaultValue: { summary: "false" } },
    },
    position: {
      control: "inline-radio",
      options: ["bottom-end", "bottom-start", "bottom-center"],
      description: "O canto em que o botão fica.",
      table: { defaultValue: { summary: "bottom-end" } },
    },
    anchor: {
      control: "inline-radio",
      options: ["viewport", "container"],
      description: "Preso à janela ou ao ancestral posicionado.",
      table: { defaultValue: { summary: "viewport" } },
    },
    color: {
      control: "inline-radio",
      options: ["primary", "neutral", "success", "destructive"],
      description: "O papel do botão.",
      table: { defaultValue: { summary: "primary" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "40px, 56px ou 64px.",
      table: { defaultValue: { summary: "md" } },
    },
    draggable: {
      control: "boolean",
      description: "A pessoa arrasta o botão até a borda que preferir.",
      table: { defaultValue: { summary: "false" } },
    },
    backdrop: {
      control: "boolean",
      description: "O véu atrás da pilha aberta.",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: { control: "text", description: "Bloqueia o botão; texto é o motivo." },
    loading: { control: "boolean", description: "Em andamento." },
    actions: { control: false, description: "As ações da pilha (`ActionConfig`)." },
    openIcon: { control: false, description: "O ícone com a pilha aberta." },
    storageKey: { control: "text", description: "Guarda a posição arrastada." },
    href: { control: "text", description: "O botão vira link." },
    onClick: { description: "A ação do botão." },
    onOpenChange: { action: "openChange" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "O botão de ação flutuante: a ação principal da tela num canto, sozinho ou abrindo uma pilha de ações.",
      },
    },
  },
  decorators: [
    (Story) => (
      <OrdersPanel>
        <Story />
      </OrdersPanel>
    ),
  ],
});

export const Playground = meta.story({
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Novo pedido" }));
    await expect(args.onClick).toHaveBeenCalled();
  },
});

export const ComRotulo = meta.story({
  name: "Com rótulo",
  parameters: {
    docs: { description: { story: "`extended` põe o rótulo ao lado do ícone." } },
  },
  args: { extended: true },
});

export const PilhaDeAcoes = meta.story({
  name: "Pilha de ações",
  parameters: {
    docs: {
      description: {
        story:
          "Com `actions`, o botão abre a pilha acima dele: é um menu, com setas, Esc e clique fora.",
      },
    },
  },
  args: { label: "Criar", actions, backdrop: true },
  // O crítico: abre pelo clique, a ação roda e a pilha fecha.
  play: async ({ canvas, canvasElement }) => {
    // A pilha vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole("button", { name: "Criar" });
    await userEvent.click(button);
    const menu = await body.findByRole("menu");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    // A ação desabilitada diz o motivo no próprio nome.
    await expect(
      within(menu).getByRole("menuitem", { name: /Agendar entrega.*Cadastre um endereço antes/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Novo pedido" }));
    await expect(onNewOrder).toHaveBeenCalled();
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument());
  },
});

export const Arrastavel = meta.story({
  name: "Arrastável",
  parameters: {
    docs: {
      description: {
        story:
          "`draggable`: o botão vai com o ponteiro e encaixa na borda lateral mais próxima; o toque curto segue acionando.",
      },
    },
  },
  args: { draggable: true },
  play: async ({ canvas, args }) => {
    // O clique sem arrasto continua acionando.
    await userEvent.click(canvas.getByRole("button", { name: "Novo pedido" }));
    await expect(args.onClick).toHaveBeenCalled();
  },
});

export const Celular = meta.story({
  name: "No celular, preso à janela",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: '`anchor="viewport"` (o padrão) prende o botão à janela, acima da área segura.',
      },
    },
  },
  args: { anchor: "viewport", label: "Criar", actions },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no botão e nas ações da pilha." } },
  },
  args: {
    label: "Criar",
    actions,
    defaultOpen: true,
    classNames: {
      button: "rounded-xl",
      item: "rounded-xl bg-secondary",
      icon: "text-primary-outline",
    },
  },
});
