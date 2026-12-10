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
          scroll: "main",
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

/** O rótulo é o primeiro filho do `grid` do item; o segundo é a cópia em negrito, invisível. */
const labelOf = (item: HTMLElement) =>
  item.querySelector<HTMLElement>(":scope > .grid > :first-child")!;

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
    for (const label of barItems(canvasElement).map(labelOf)) {
      await expect(label.scrollHeight).toBeLessThanOrEqual(label.clientHeight);
    }
    // Ícones e rótulos na mesma linha, o Mais também: o ícone dele tem o
    // tamanho dos ícones dos links.
    const labelTops = barItems(canvasElement).map(
      (item) => labelOf(item).getBoundingClientRect().top,
    );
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

/**
 * As medidas da barra no degrau `x-large` em 390px: o rótulo não cresce com o
 * degrau (é o do padrão, 14,93px), nada passa da borda da barra, nenhuma
 * palavra quebra no meio (cada uma cabe na coluna ou sai cortada com
 * reticências, numa linha só), o rótulo tem no máximo duas linhas e os ícones
 * ficam na mesma linha. Devolve a altura de cada rótulo e as palavras cortadas,
 * para a story dizer o que quebrou e o que cortou.
 */
async function expectXLargeBarFits(canvasElement: HTMLElement) {
  await canvasElement.ownerDocument.fonts.ready;
  const root = document.documentElement;
  await expect(root.getAttribute("data-size")).toBe("x-large");
  const bar = canvasElement.querySelector<HTMLElement>("[data-slot=bottom-nav]")!;
  const barBox = bar.getBoundingClientRect();
  await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
  await expect(barBox.right).toBeLessThanOrEqual(window.innerWidth);
  const labelSizes = () =>
    barItems(canvasElement).map((item) => parseFloat(getComputedStyle(labelOf(item)).fontSize));
  const xLarge = labelSizes();
  // O degrau da pessoa não cresce o rótulo: o tamanho é o do degrau padrão
  // (14,93px no celular, o texto de 14px na escala do breakpoint).
  root.setAttribute("data-size", "default");
  const standard = labelSizes();
  root.setAttribute("data-size", "x-large");
  await expect(xLarge).toEqual(standard);
  for (const size of standard) await expect(size).toBeCloseTo(14.93, 1);
  const tops: number[] = [];
  const heights: Record<string, number> = {};
  const cut: string[] = [];
  for (const item of barItems(canvasElement)) {
    const itemBox = item.getBoundingClientRect();
    await expect(itemBox.left).toBeGreaterThanOrEqual(barBox.left - 1);
    await expect(itemBox.right).toBeLessThanOrEqual(barBox.right + 1);
    await expect(itemBox.bottom).toBeLessThanOrEqual(barBox.bottom + 1);
    const label = labelOf(item);
    const labelBox = label.getBoundingClientRect();
    // Sem corte: as linhas que sobram cabem no que o rótulo mostra (até duas).
    await expect(label.scrollHeight).toBeLessThanOrEqual(label.clientHeight + 1);
    await expect(labelBox.height).toBeLessThanOrEqual(
      2 * parseFloat(getComputedStyle(label).lineHeight) + 1,
    );
    await expect(labelBox.right).toBeLessThanOrEqual(itemBox.right + 1);
    // Nenhuma palavra quebra no meio: cada palavra é uma caixa de uma linha
    // (o sufixo `sr-only` da contagem fica de fora) que cabe na coluna ou sai
    // cortada com reticências.
    const lineHeight = parseFloat(getComputedStyle(label).lineHeight);
    const words = [...label.querySelectorAll<HTMLElement>(":scope > span:not(.sr-only)")];
    for (const word of words) {
      await expect(word.getBoundingClientRect().height).toBeLessThanOrEqual(lineHeight + 1);
      if (word.scrollWidth > word.clientWidth + 1) {
        await expect(getComputedStyle(word).textOverflow).toBe("ellipsis");
        cut.push(word.textContent ?? "");
      }
    }
    // Rótulo em nó (sem as caixas por palavra): a sonda confere que cada
    // palavra, numa linha só e na fonte do item, cabe na largura do rótulo.
    let probed = 0;
    if (words.length === 0) {
      const visible = label.cloneNode(true) as HTMLElement;
      visible.querySelectorAll(".sr-only").forEach((node) => node.remove());
      for (const text of (visible.textContent ?? "").split(/\s+/).filter(Boolean)) {
        const probe = document.createElement("span");
        probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
        probe.textContent = text;
        label.parentElement!.append(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        await expect(width).toBeLessThanOrEqual(label.clientWidth + 1);
        probed += 1;
      }
    }
    // O laço precisa ter medido alguma palavra: sem isso, a story não prova nada.
    await expect(words.length + probed).toBeGreaterThan(0);
    tops.push(item.firstElementChild!.getBoundingClientRect().top);
    heights[label.parentElement!.dataset.label ?? ""] = labelBox.height;
  }
  // Os ícones seguem na mesma linha, quebre ou não algum rótulo.
  await expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
  return { heights, cut };
}

export const CincoItensXLarge = meta.story({
  name: "Cinco itens no celular com tamanho x-large",
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [withXLargeSize],
  args: { nav: fiveItems, activeId: "orders" },
  parameters: {
    docs: {
      description: {
        story:
          "Em 390px com o tamanho `x-large`, o rótulo mantém o tamanho padrão: os cinco cabem inteiros, sem palavra quebrada e sem corte.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    // Os cinco inteiros: nenhuma palavra cortada.
    const { cut } = await expectXLargeBarFits(canvasElement);
    await expect(cut).toEqual([]);
  },
});

const withTwoWordLabel: NavConfig = [
  {
    id: "main",
    items: [
      { id: "home", label: "Início", icon: <HouseIcon />, href: "#inicio", mobile: true },
      nav[0]!.items[0]!,
      {
        id: "stock",
        label: "Movimentações",
        icon: <PackageIcon />,
        href: "#estoque",
        mobile: true,
      },
      {
        id: "tax",
        label: "Notas fiscais",
        icon: <FileTextIcon />,
        href: "#notas",
        mobile: true,
      },
      nav[0]!.items[3]!,
    ],
  },
];

export const RotuloDeDuasLinhasXLarge = meta.story({
  name: "Rótulo de duas linhas com tamanho x-large",
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [withXLargeSize],
  args: { nav: withTwoWordLabel, activeId: "orders" },
  parameters: {
    docs: {
      description: {
        story:
          "Um rótulo de duas palavras (Notas fiscais) quebra em duas linhas, entre as palavras; a palavra única que não cabe (Movimentações) sai cortada com reticências, nunca quebrada no meio. Os ícones de todos os itens seguem na mesma linha.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const { heights, cut } = await expectXLargeBarFits(canvasElement);
    // As duas palavras em duas linhas: mais alto que o rótulo de uma linha.
    await expect(heights["Notas fiscais"]).toBeGreaterThan(heights["Início"]! + 5);
    // A palavra única que não cabe corta com reticências, numa linha só.
    await expect(cut).toContain("Movimentações");
    await expect(heights["Movimentações"]).toBeCloseTo(heights["Início"]!, 0);
  },
});

const sixItems: NavConfig = [
  {
    id: "main",
    items: [
      { id: "home", label: "Início", icon: <HouseIcon />, href: "#inicio", mobile: true },
      ...nav[0]!.items.slice(0, 3),
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "#faturas", mobile: true },
      {
        id: "stock",
        label: "Movimentações",
        icon: <PackageIcon />,
        href: "#estoque",
        mobile: true,
      },
      { id: "reports", label: "Relatórios", icon: <FileTextIcon />, href: "#relatorios" },
    ],
  },
];

export const SeisItensSemMais = meta.story({
  name: "Seis itens sem o Mais",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { nav: sixItems, activeId: "orders", more: false },
  parameters: {
    docs: {
      description: {
        story:
          "Seis itens `mobile` em 390px, sem rótulo curto e com `more={false}`: o rótulo quebra só entre palavras, e a palavra que não cabe corta com reticências (Movimentações), nunca no meio. Com `shortLabel` no item, o rótulo curto entra no lugar.",
      },
    },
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
