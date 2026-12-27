import { LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { UserMenu } from "@geminexus/reactify/components/shell/user-menu/user-menu";
import preview from "../../.storybook/preview";

const signOut = fn();

const actions = [
  { id: "profile", label: "Meu perfil", icon: <UserIcon aria-hidden />, href: "#perfil" },
  {
    id: "settings",
    label: "Configurações",
    icon: <SettingsIcon aria-hidden />,
    href: "#configuracoes",
  },
  {
    id: "sign-out",
    label: "Sair",
    icon: <LogOutIcon aria-hidden />,
    destructive: true,
    onSelect: signOut,
  },
];

const meta = preview.meta({
  title: "Casca/UserMenu",
  component: UserMenu,
  args: {
    name: "Renata Souza",
    email: "renata@lojaaurora.com.br",
    actions,
    trigger: "avatar",
    size: "md",
    collapsed: false,
  },
  argTypes: {
    name: { control: "text", description: "Nome: iniciais, cabeçalho e nome do gatilho." },
    email: { control: "text", description: "E-mail: a linha de apoio." },
    description: { control: "text", description: "A linha de apoio no lugar do e-mail." },
    src: { control: "text", description: "URL da foto." },
    color: {
      control: "inline-radio",
      options: ["neutral", "primary", "success", "warning", "danger"],
      description: "Tom do fundo das iniciais.",
      table: { defaultValue: { summary: '"neutral"' } },
    },
    actions: { control: false, description: "As ações da conta (`ActionConfig`)." },
    sections: { control: false, description: "Grupos de ações antes das `actions`." },
    children: { control: false, description: "Conteúdo próprio entre a pessoa e as ações." },
    trigger: {
      control: "inline-radio",
      options: ["avatar", "person"],
      description: "Só o avatar, ou a pessoa inteira.",
      table: { defaultValue: { summary: '"avatar"' } },
    },
    collapsed: { control: "boolean", description: "Recolhe o gatilho `person` para o avatar." },
    size: {
      control: "inline-radio",
      options: ["sm", "md"],
      description: "Lado do avatar do gatilho.",
      table: { defaultValue: { summary: '"md"' } },
    },
    label: { control: "text", description: "Nome acessível do gatilho." },
    open: { control: false, description: "Menu aberto (controlado)." },
    defaultOpen: { control: false, description: "Começa aberto." },
    onOpenChange: { action: "onOpenChange" },
    itemProps: { control: false, description: "Props do elemento de cada item." },
    classNames: { control: false, description: "Classes por parte." },
    slots: { control: false, description: "Conteúdo das partes (`header`)." },
    slotProps: { control: false, description: "Props das subpeças." },
  },
  parameters: {
    docs: {
      description: {
        component: "O menu da conta: o avatar abre a pessoa, as ações e o sair.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas, canvasElement }) => {
    // O menu vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Conta de Renata Souza" }));
    const menu = await body.findByRole("menu");
    // O menu entra animando: a pessoa do cabeçalho fica visível em seguida.
    await waitFor(() => expect(within(menu).getByText("renata@lojaaurora.com.br")).toBeVisible());
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Sair" }));
    await waitFor(() => expect(signOut).toHaveBeenCalled());
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument());
  },
});

export const PessoaNoGatilho = meta.story({
  name: "Pessoa no gatilho, com seções",
  parameters: {
    docs: {
      description: {
        story:
          "A forma do pé da barra lateral: a pessoa inteira abre o menu, com as lojas em seção.",
      },
    },
  },
  args: {
    trigger: "person",
    description: "Loja Aurora",
    sections: [
      {
        id: "stores",
        label: "Lojas",
        actions: [
          { id: "store-aurora", label: "Loja Aurora", onSelect: fn() },
          { id: "store-serra", label: "Empório Serra Azul", onSelect: fn() },
        ],
      },
    ],
    slotProps: { popup: { side: "bottom" } },
  },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: /Renata Souza/ }));
    const group = await body.findByRole("group", { name: "Lojas" });
    await waitFor(() => expect(group).toBeVisible());
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` na caixa e no cabeçalho, com a cor da marca." } },
  },
  args: {
    color: "primary",
    defaultOpen: true,
    classNames: { popup: "min-w-72", header: "bg-muted rounded-md" },
  },
});
