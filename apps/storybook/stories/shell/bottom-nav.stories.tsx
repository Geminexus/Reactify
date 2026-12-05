import { FileTextIcon, PackageIcon, ShoppingCartIcon, TruckIcon, UsersIcon } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";

import { BottomNav } from "@geminexus/reactify/components/shell/bottom-nav/bottom-nav";
import { AppShellContext } from "@geminexus/reactify/components/shell/app-shell/app-shell-context";
import type { NavConfig } from "@geminexus/reactify/components/shell/nav/nav";
import preview from "../../.storybook/preview";

const nav: NavConfig = [
  {
    id: "main",
    items: [
      {
        id: "orders",
        label: "Pedidos",
        icon: <ShoppingCartIcon />,
        href: "#pedidos",
        badge: 3,
        mobile: true,
      },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "#clientes", mobile: true },
      { id: "deliveries", label: "Entregas", icon: <TruckIcon />, href: "#entregas", mobile: true },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "#faturas" },
      {
        id: "catalog",
        label: "Cadastros",
        icon: <PackageIcon />,
        children: [{ id: "products", label: "Produtos", href: "#produtos" }],
      },
    ],
  },
];

const setOpen = fn();

const meta = preview.meta({
  title: "Cascas/BottomNav",
  component: BottomNav,
  args: { nav, activeId: "orders" },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <AppShellContext.Provider
        value={{
          isMobile: true,
          open: false,
          setOpen,
          hasStart: true,
          variant: "flat",
          railPinned: false,
          setRailPinned: () => {},
          startHidden: false,
          setStartHidden: () => {},
          startMode: null,
          setStartMode: () => {},
          hasEnd: false,
          endOpen: false,
          setEndOpen: () => {},
          nav: undefined,
          activeId: undefined,
          mainRef: { current: null },
        }}
      >
        <div className="h-48">
          <Story />
        </div>
      </AppShellContext.Provider>
    ),
  ],
});

export const Customizado = meta.story({
  name: "Customizado",
  args: {
    className: "bg-muted",
    classNames: {
      item: "rounded-xl",
      more: "text-foreground font-semibold",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: /Pedidos/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Mais" }));
    await expect(setOpen).toHaveBeenCalledWith(true);
  },
  parameters: {
    docs: {
      description: {
        story:
          "`className` na raiz e `classNames` no `item` e no `more`. Só os links com `mobile: true` entram; o botão Mais abre a drawer com o resto da navegação.",
      },
    },
  },
});
