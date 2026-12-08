import {
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  ShoppingCartIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { BottomNav } from "@geminexus/reactify/components/shell/bottom-nav/bottom-nav";
import { AppShellContext } from "@geminexus/reactify/components/shell/app-shell/app-shell-context";
import type { NavConfig } from "@geminexus/reactify/components/shell/nav/nav";
import preview from "../../.storybook/preview";
import { withXLargeSize } from "../x-large-size.fixture";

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

const fiveItems: NavConfig = [
  {
    id: "main",
    items: [
      { id: "home", label: "Início", icon: <HouseIcon />, href: "#inicio", mobile: true },
      ...nav[0]!.items,
    ],
  },
];

/** Os itens da barra (links e o Mais), na ordem. */
const barItems = (canvasElement: HTMLElement) => [
  ...canvasElement.querySelectorAll<HTMLElement>("[data-slot=bottom-nav] > *"),
];

export const CincoItens = meta.story({
  name: "Cinco itens no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Quatro links e o Mais em 390px: cada coluna parte da largura do rótulo e divide a sobra, os rótulos ficam inteiros, e nada pula quando o ativo (em negrito) muda. Toque em Entregas.",
      },
    },
  },
  render: function Render(args) {
    const [active, setActive] = useState("orders");
    return (
      <div
        onClickCapture={(event) => {
          const link = (event.target as HTMLElement).closest("a");
          const item = fiveItems[0]!.items.find(
            (entry) => "href" in entry && entry.href === link?.getAttribute("href"),
          );
          if (item) {
            event.preventDefault();
            setActive(item.id);
          }
        }}
      >
        <BottomNav {...args} nav={fiveItems} activeId={active} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // A largura parte do rótulo: mede só com a fonte do kit carregada.
    await canvasElement.ownerDocument.fonts.ready;
    const widths = () => barItems(canvasElement).map((item) => item.getBoundingClientRect().width);
    const before = widths();
    await expect(before).toHaveLength(5);
    // Nenhum rótulo cortado em 390px.
    for (const label of canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=bottom-nav] .line-clamp-2",
    )) {
      await expect(label.scrollHeight).toBeLessThanOrEqual(label.clientHeight);
    }
    // Ícones e rótulos na mesma linha, o Mais também: o ícone dele tem o
    // tamanho dos ícones dos links.
    const labelTops = [
      ...canvasElement.querySelectorAll<HTMLElement>("[data-slot=bottom-nav] .line-clamp-2"),
    ].map((label) => label.getBoundingClientRect().top);
    await expect(new Set(labelTops).size).toBe(1);
    // O ativo muda e as colunas não pulam.
    await userEvent.click(canvas.getByRole("link", { name: "Entregas" }));
    await expect(canvas.getByRole("link", { name: "Entregas" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(widths()).toEqual(before);
  },
});

export const CincoItensXLarge = meta.story({
  name: "Cinco itens no celular com tamanho x-large",
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [withXLargeSize],
  args: { nav: fiveItems, activeId: "orders" },
  parameters: {
    docs: {
      description: {
        story:
          "Em 390px com o tamanho `x-large`, o rótulo quebra em até duas linhas: nenhum fica cortado e nada passa da borda da barra.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await canvasElement.ownerDocument.fonts.ready;
    await expect(document.documentElement.getAttribute("data-size")).toBe("x-large");
    const bar = canvasElement.querySelector<HTMLElement>("[data-slot=bottom-nav]")!;
    const barBox = bar.getBoundingClientRect();
    await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
    await expect(barBox.right).toBeLessThanOrEqual(window.innerWidth);
    for (const item of barItems(canvasElement)) {
      const itemBox = item.getBoundingClientRect();
      await expect(itemBox.left).toBeGreaterThanOrEqual(barBox.left - 1);
      await expect(itemBox.right).toBeLessThanOrEqual(barBox.right + 1);
      await expect(itemBox.bottom).toBeLessThanOrEqual(barBox.bottom + 1);
      const label = item.querySelector<HTMLElement>(".line-clamp-2")!;
      const labelBox = label.getBoundingClientRect();
      // Sem corte: as linhas cabem no que o rótulo mostra (até duas).
      await expect(label.scrollHeight).toBeLessThanOrEqual(label.clientHeight + 1);
      await expect(labelBox.left).toBeGreaterThanOrEqual(itemBox.left - 1);
      await expect(labelBox.right).toBeLessThanOrEqual(itemBox.right + 1);
    }
  },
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
