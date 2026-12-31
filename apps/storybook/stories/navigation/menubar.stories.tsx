import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Menubar } from "@geminexus/reactify/components/navigation/menubar/menubar";
import preview from "../../.storybook/preview";
import { orderMenus } from "./menubar.fixtures";

const onNew = fn();
const onSidebar = fn();

const meta = preview.meta({
  title: "Navegação/Menubar",
  component: Menubar,
  args: {
    menus: orderMenus({ onNew, onSidebar }),
    collapsed: false,
    disabled: false,
  },
  argTypes: {
    menus: { control: false, description: "Os menus da barra: `id`, `label` e `actions`." },
    label: { control: "text", description: "O nome da barra para o leitor de tela." },
    collapsed: {
      control: "boolean",
      description: "Recolhe a barra num botão só. Padrão: só no celular.",
      table: { defaultValue: { summary: "{ mobile: true }" } },
    },
    collapsedLabel: { control: "text", description: "O rótulo do botão da barra recolhida." },
    disabled: {
      control: "boolean",
      description: "Bloqueia a barra inteira.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: "A barra de menus de um app, descrita por dados, com atalhos e submenus.",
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
        story: "Uma parada de Tab; as setas andam entre os menus e a seta para baixo abre.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await expect(canvas.getByRole("menuitem", { name: "Arquivo" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(canvas.getByRole("menuitem", { name: "Exibir" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const toggle = await body.findByRole("menuitemcheckbox", { name: "Barra lateral" });
    await waitFor(() => expect(toggle).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(onSidebar).toHaveBeenCalled();
    // O item de ligar não fecha o menu; o Esc fecha e devolve o foco ao botão.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.getByRole("menuitem", { name: "Exibir" })).toHaveFocus());
  },
});

export const Recolhida = meta.story({
  name: "Recolhida no celular",
  args: { collapsed: true },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "No celular, a barra vira um botão e cada menu, um submenu dele.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Menu" }));
    // O menu da barra é o submenu "Arquivo"; a ação dele roda e fecha tudo.
    await userEvent.click(await body.findByRole("menuitem", { name: "Arquivo" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Novo pedido" }));
    await expect(onNew).toHaveBeenCalled();
    await waitFor(() => expect(body.queryAllByRole("menu")).toHaveLength(0));
  },
});

export const Customizado = meta.story({
  args: {
    className: "rounded-md border border-border bg-card p-1",
    classNames: {
      trigger: "rounded-full",
      shortcut: "opacity-80",
      separator: "bg-primary/30",
    },
  },
});
