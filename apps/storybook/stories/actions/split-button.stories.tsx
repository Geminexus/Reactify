import { expect, fn, userEvent, within } from "storybook/test";

// O menu carrega sob demanda: estático aqui, já está na memória quando a
// story abre o menu.
import "@geminexus/reactify/components/actions/action-menu/action-menu";
import { SplitButton } from "@geminexus/reactify/components/actions/split-button/split-button";
import preview from "../../.storybook/preview";

const onSaveAndNew = fn();

const actions = [
  { id: "novo", label: "Salvar e criar outro", onSelect: onSaveAndNew },
  { id: "rascunho", label: "Salvar como rascunho", onSelect: () => {} },
];

const meta = preview.meta({
  title: "Ações/SplitButton",
  component: SplitButton,
  args: {
    children: "Salvar pedido",
    actions,
    variant: "flat",
    color: "primary",
    size: "md",
    loading: false,
    disabled: false,
    block: false,
    onClick: fn(),
  },
  argTypes: {
    children: { control: "text", description: "O rótulo da ação principal." },
    actions: { control: false, description: "As outras ações, no menu da seta." },
    variant: {
      control: "inline-radio",
      options: ["flat", "tonal", "outlined", "text"],
      description: "O estilo dos dois botões.",
    },
    color: {
      control: "inline-radio",
      options: ["primary", "neutral", "success", "destructive"],
      description: "O papel dos dois botões.",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "xl"],
      description: "O tamanho dos dois botões.",
      table: { defaultValue: { summary: "md" } },
    },
    loading: {
      control: "boolean",
      description: "A ação principal em andamento; a seta espera.",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "text",
      description: "Bloqueia o conjunto; texto é o motivo.",
    },
    block: {
      control: "boolean",
      description: "Largura toda: o botão principal cresce.",
      table: { defaultValue: { summary: "false" } },
    },
    menuLabel: { control: "text", description: "O nome acessível da seta." },
    onClick: { description: "A ação principal." },
    onOpenChange: { action: "openChange" },
  },
  parameters: {
    docs: {
      description: {
        component: "A ação principal e a seta que abre o menu das variações.",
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
        story: "Tab chega ao botão e depois à seta; Enter abre o menu e a escolha roda a ação.",
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    onSaveAndNew.mockClear();
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const primary = canvas.getByRole("button", { name: "Salvar pedido" });
    const toggle = canvas.getByRole("button", { name: "Mais opções de Salvar pedido" });
    primary.focus();
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const menu = await body.findByRole("menu");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Salvar e criar outro" }));
    await expect(onSaveAndNew).toHaveBeenCalledTimes(1);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const Estados = meta.story({
  parameters: {
    docs: { description: { story: "Em andamento, bloqueado com motivo e nos outros estilos." } },
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      <SplitButton {...args} loading />
      <SplitButton {...args} disabled="Escolha o cliente antes de salvar." />
      <SplitButton {...args} variant="tonal" color="neutral" />
      <SplitButton {...args} variant="outlined" color="neutral" size="sm" />
      <div className="w-72">
        <SplitButton {...args} block size="lg" />
      </div>
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` nas duas partes: `primary` e `toggle`." } },
  },
  args: {
    variant: "outlined",
    color: "neutral",
    classNames: { primary: "font-semibold", toggle: "px-3" },
  },
});
