import { useState } from "react";
import { PlusIcon, StoreIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

import { AppBar } from "./app-bar";
import { AppShellContext } from "../app-shell/app-shell-context";
import { Button } from "../../actions/button/button";
import preview from "../../../../../../apps/docs/.storybook/preview";

// Shell mínimo: a AppBar só mostra o botão de menu no celular, dentro dele.
function MobileShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <AppShellContext.Provider
      value={{ isMobile: true, open, setOpen, hasStart: true, variant: "flat" }}
    >
      {children}
    </AppShellContext.Provider>
  );
}

const meta = preview.meta({
  title: "Cascas/AppBar",
  component: AppBar,
  args: {
    brand: (
      <span className="flex items-center gap-2">
        <StoreIcon aria-hidden className="size-5" />
        Loja Centro
      </span>
    ),
    title: "Pedidos",
    actions: (
      <Button size="sm">
        <PlusIcon aria-hidden /> Novo pedido
      </Button>
    ),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["docked", "floating"],
      description:
        "`docked`: faixa na largura toda, com filete embaixo. `floating`: pílula com sombra. Dentro de um `AppShell` `inset`, o padrão vira um painel com borda e raio.",
      table: { defaultValue: { summary: "docked" } },
    },
  },
  decorators: [
    (Story) => (
      <MobileShell>
        <Story />
      </MobileShell>
    ),
  ],
});

export const Celular = meta.story({
  name: "Celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    brand: (
      <span className="flex items-center gap-2">
        <StoreIcon aria-hidden className="size-5" />
        Distribuidora Central de Produtos
      </span>
    ),
    title: "Pedidos em aberto",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Com o botão de menu, a marca sai abaixo de 640px (`sm`) e o título fica com o espaço.
    await expect(canvas.getByRole("button", { name: "Abrir menu" })).toBeVisible();
    await expect(canvas.getByText("Distribuidora Central de Produtos")).not.toBeVisible();
    const title = canvas.getByText("Pedidos em aberto");
    await expect(title.getBoundingClientRect().width).toBeGreaterThan(48);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Celular (390px) com marca longa. Corte: abaixo de 640px (`sm`), com o botão de menu na barra, a marca sai e o título fica com o espaço; a marca segue na drawer. De 640px para cima, a marca volta.",
      },
    },
  },
});

export const Customizado = meta.story({
  name: "Customizado",
  args: {
    className: "bg-muted",
    classNames: {
      menuButton: "bg-background",
      title: "text-center text-muted-foreground",
      brand: "uppercase tracking-wide",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Pedidos")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Abrir menu" }));
  },
  parameters: {
    docs: {
      description: {
        story:
          "`className` na raiz e `classNames` no `menuButton`, na `brand` e no `title`. O botão de menu só aparece no celular, dentro de um `AppShell` com drawer `start`.",
      },
    },
  },
});

export const Flutuante = meta.story({
  name: "Flutuante",
  args: { variant: "floating" },
  parameters: {
    docs: {
      description: {
        story:
          '`variant="floating"`: a pílula afastada das bordas, com sombra. O padrão é `docked`, a faixa na largura toda com filete embaixo.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("banner");
    await expect(bar).toHaveAttribute("data-variant", "floating");
    await expect(parseFloat(getComputedStyle(bar).borderTopLeftRadius)).toBeGreaterThan(20);
  },
});
