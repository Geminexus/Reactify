import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { PackageXIcon, ShoppingCartIcon, StarIcon, WalletIcon } from "lucide-react";

import { Metric } from "@geminexus/reactify/components/data/metric/metric";
import preview from "../../.storybook/preview";

// O cartão de cada métrica do painel: a borda e o espaço vão no `className`.
const card = "rounded-lg border border-border bg-card p-4";

const meta = preview.meta({
  title: "Dados/Metric",
  component: Metric,
  args: {
    label: "Receita no mês",
    value: 48_210.5,
    format: "currency",
    delta: { value: 3_150, label: "vs. mês anterior", goodWhen: "up" },
  },
  argTypes: {
    layout: {
      control: "inline-radio",
      options: ["label-first", "value-first"],
      description: "O rótulo ou o número em cima.",
      table: { defaultValue: { summary: "label-first" } },
    },
    chevron: {
      control: "boolean",
      description: "A seta depois do rótulo, com href ou onClick.",
      table: { defaultValue: { summary: "true" } },
    },
    onClick: { control: false, description: "Ação na mesma tela: a métrica vira botão." },
    label: { control: "text", description: "O que o número mede." },
    value: { control: "number", description: "Valor; ausente aparece como “—”." },
    format: {
      control: "inline-radio",
      options: ["integer", "decimal", "percent", "currency", "duration", "compact"],
      description:
        "Mesmos formatos da coluna `number` da `DataTable` (`percent` recebe a fração, 0.12 vira 12%; duração em ms; `compact` abrevia a partir de 10 mil), no `locale` e na `currency` do `KitProvider`.",
      table: { defaultValue: { summary: "integer" } },
    },
    fractionDigits: {
      control: { type: "number", min: 0, max: 20 },
      description: "Casas fixas do valor em `decimal` e `percent`.",
    },
    delta: {
      control: "object",
      description:
        "Variação no período: `value`, `label` do período, `goodWhen` (`up`/`down`) para o tom e `format`/`fractionDigits` próprios (padrão: os da métrica).",
    },
    loading: {
      control: "boolean",
      description: "Esqueleto no número e na variação; anuncia “Carregando”.",
      table: { defaultValue: { summary: "false" } },
    },
    prependIcon: { control: false, description: "Ícone antes do rótulo (`ReactNode`)." },
    href: {
      control: "text",
      description: "A métrica inteira vira link, pelo `linkRenderer` do `KitProvider`.",
    },
    className: { control: false, description: "Classes extras na raiz da métrica." },
    classNames: {
      control: "object",
      description: "Classes por parte: `label`, `value`, `trend` e `icon`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: "Um número com nome, em algarismos tabulares, com a variação opcional.",
      },
    },
  },
});

export const Playground = meta.story();

export const Painel = meta.story({
  name: "Painel de métricas",
  parameters: {
    // A grade mede o contêiner: no layout centrado ele não teria largura própria.
    layout: "padded",
  },
  render: () => (
    <div className="@container w-full">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
        <Metric
          label="Receita no mês"
          value={48_200}
          format="currency"
          prependIcon={<WalletIcon aria-hidden />}
          href="/faturas"
          delta={{ value: 0.12, format: "percent", label: "vs. mês anterior", goodWhen: "up" }}
          className={card}
        />
        <Metric
          label="Taxa de devolução"
          value={0.032}
          format="percent"
          fractionDigits={1}
          prependIcon={<PackageXIcon aria-hidden />}
          delta={{ value: -0.004, label: "vs. mês anterior", goodWhen: "down" }}
          className={card}
        />
        <Metric
          label="Nota média dos produtos"
          value={4.6}
          format="decimal"
          fractionDigits={1}
          prependIcon={<StarIcon aria-hidden />}
          delta={{ value: 0.2, label: "vs. mês anterior", goodWhen: "up" }}
          className={card}
        />
        <Metric
          label="Pedidos em aberto"
          loading
          prependIcon={<ShoppingCartIcon aria-hidden />}
          delta={{ value: 0 }}
          className={card}
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // O contêiner tem largura própria: nenhum cartão encolhe a uma coluna de letras.
    for (const metric of canvasElement.querySelectorAll("[data-slot=metric]")) {
      await expect(metric.getBoundingClientRect().width).toBeGreaterThanOrEqual(160);
    }
  },
});

export const Variantes = meta.story({
  render: () => (
    <div className="grid w-[48rem] max-w-full grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-6 border-y border-border py-4">
      <Metric
        label="Pedidos"
        value={1284}
        format="integer"
        delta={{ value: 96, label: "vs. semana anterior", goodWhen: "up" }}
      />
      <Metric
        label="Receita"
        value={48_210.5}
        format="currency"
        delta={{ value: -1_250, label: "vs. semana anterior", goodWhen: "up" }}
      />
      <Metric label="Visitas" value={1_482_310} format="compact" />
      <Metric
        label="Tempo médio de atendimento"
        value={65_000}
        format="duration"
        delta={{ value: 0 }}
      />
    </div>
  ),
});

export const SemValor = meta.story({
  name: "Sem valor",
  args: { label: "Receita no mês", value: null, delta: undefined },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: { layout: "padded" },
  render: Painel.input.render,
});

export const Carregando = meta.story({
  args: { label: "Pedidos em aberto", value: undefined, loading: true },
});

export const EmLinha = meta.story({
  name: "Em linha",
  render: () => (
    // Sem largura dada: cada métrica tem a largura do próprio conteúdo.
    <div className="flex flex-wrap items-start gap-8">
      <Metric label="Pedidos" value={1284} delta={{ value: 96, goodWhen: "up" }} />
      <Metric label="Receita" value={48_210.5} format="currency" />
      <div className="inline-flex rounded-lg border border-border p-4">
        <Metric label="Visitas" value={1_482_310} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Na largura intrínseca, o número cabe inteiro: nada cortado, e ele não
    // vira parada de Tab.
    for (const number of canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=truncated-text]",
    )) {
      await expect(number.scrollWidth).toBeLessThanOrEqual(number.clientWidth);
      await expect(number).not.toHaveAttribute("tabindex");
    }
  },
});

export const ValorLongo = meta.story({
  name: "Valor longo",
  args: {
    label: "Faturamento do mês",
    value: 182_430,
    format: "currency",
    delta: undefined,
    className: card,
  },
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      <div className="w-40">
        <Metric {...args} />
      </div>
      <div className="w-40">
        <Metric {...args} label="Faturamento acumulado" value={1_284_310_482.75} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [fits, cut] = [...canvasElement.querySelectorAll<HTMLElement>("[data-slot=metric]")];
    for (const root of [fits!, cut!]) {
      const value = root.querySelector<HTMLElement>("dd > span")!;
      await expect(value.getBoundingClientRect().right).toBeLessThanOrEqual(
        root.getBoundingClientRect().right,
      );
      // Cada linha nova começa logo depois do espaço da moeda, nunca entre os
      // algarismos ("182.430," e "00" não se lê).
      const lineStarts = linesOf(value);
      for (const previous of lineStarts) {
        await expect([" ", " "]).toContain(previous);
      }
    }
    // "R$ 182.430,00": a moeda numa linha e o número inteiro na outra, sem corte.
    const fitsValue = fits!.querySelector<HTMLElement>("dd > span")!;
    await expect(linesOf(fitsValue)).toHaveLength(1);
    await expect(fitsValue.scrollWidth).toBeLessThanOrEqual(fitsValue.clientWidth);
    // Inteiro, o número não vira parada de Tab.
    await expect(within(fits!).getByText("182.430,00")).not.toHaveAttribute("tabindex");
    // O número maior que o cartão corta, vira parada de Tab e abre inteiro na
    // dica, no mouse e no foco.
    const full = "1.284.310.482,75";
    const number = within(cut!).getByText(full);
    await waitFor(() => expect(number).toHaveAttribute("tabindex", "0"));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.hover(number);
    await waitFor(() => expect(body.getAllByText(full)).toHaveLength(2));
    await userEvent.unhover(number);
    await waitFor(() => expect(body.getAllByText(full)).toHaveLength(1));
    number.focus();
    await waitFor(() => expect(body.getAllByText(full)).toHaveLength(2));
    number.blur();
  },
});

/** O caractere que fica antes de cada quebra de linha do texto do elemento. */
function linesOf(element: HTMLElement): string[] {
  const chars: { char: string; top: number }[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      chars.push({ char: text[i]!, top: range.getBoundingClientRect().top });
    }
  }
  return chars.flatMap((current, i) =>
    i > 0 && current.top > chars[i - 1]!.top + 1 ? [chars[i - 1]!.char] : [],
  );
}

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    label: "Receita total dos pedidos pagos com cartão parcelado no período",
    delta: {
      value: -1_250,
      label: "em relação ao mesmo período do mês anterior",
      goodWhen: "up",
    },
  },
  render: (args) => (
    <div className="w-56 border border-dashed border-border p-3">
      <Metric {...args} />
    </div>
  ),
});

export const NumeroEmCima = meta.story({
  name: "Número em cima, ação sem seta",
  args: { onClick: fn() },
  globals: { viewport: { value: "celular", isRotated: false } },
  render: (args) => (
    <div className="grid grid-cols-3 gap-2">
      {[
        { label: "Músicas", value: 214 },
        { label: "Álbuns", value: 18 },
        { label: "Parcerias", value: 37 },
      ].map((item) => (
        <Metric
          key={item.label}
          label={item.label}
          value={item.value}
          layout="value-first"
          chevron={false}
          onClick={args.onClick}
          className={card}
        />
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "layout value-first põe o número em cima; onClick age na mesma tela; chevron={false} evita quebrar o rótulo num terço da largura.",
      },
    },
  },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Parcerias" });
    const metric = button.closest("[data-slot=metric]") as HTMLElement;
    const value = metric.querySelector("[data-slot=metric-value]") as HTMLElement;
    // O número fica acima do rótulo.
    await expect(value.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      button.getBoundingClientRect().top + 1,
    );
    // O rótulo cabe numa linha (sem a seta a empurrar).
    const lineHeight = parseFloat(getComputedStyle(button).lineHeight);
    await expect(button.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.5);
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalled();
  },
});

export const Customizado = meta.story({
  args: {
    label: "Faturas emitidas no trimestre, todas as filiais",
    value: 1_284,
    format: "integer",
    delta: { value: 96, label: "vs. trimestre anterior", goodWhen: "up" },
    className: "w-72 rounded-lg border border-border p-4",
    classNames: {
      label: "font-semibold tracking-wide uppercase",
      value: "text-3xl",
      trend: "rounded-sm",
    },
  },
});
