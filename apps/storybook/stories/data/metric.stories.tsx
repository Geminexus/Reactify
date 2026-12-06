import { expect, userEvent, waitFor, within } from "storybook/test";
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
        component: `Um número com nome, em algarismos tabulares, com a variação opcional.

**Quando usar**
- Resumo de uma área: pedidos no período, receita, visitas, tempo médio de atendimento.
- Num painel, em grade que segue o contêiner (uma, duas ou quatro colunas), cada métrica num cartão; com \`href\`, o cartão inteiro leva ao detalhe.

**Quando não usar**
- Para série no tempo: use um gráfico.
- Para número dentro de uma tabela: use a coluna \`number\` da \`DataTable\`.
- Sem dado real: não invente métrica para encher a tela.`,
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
    docs: {
      description: {
        story:
          "A grade segue o contêiner (`@container` com `grid @kit-sm:grid-cols-2 @kit-lg:grid-cols-4`): uma coluna, duas a partir de 640px, quatro a partir de 1024px. A receita leva às faturas (o cartão inteiro é o link); a variação dela vem em porcentagem, num formato diferente do valor.",
      },
    },
  },
  render: () => (
    <div className="@container w-full">
      <div className="grid gap-4 @kit-sm:grid-cols-2 @kit-lg:grid-cols-4">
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

export const Fileira = meta.story({
  name: "Fileira de métricas",
  parameters: {
    docs: {
      description: {
        story:
          "Pedidos e receita melhoram para cima; o tempo de atendimento, para baixo. A moeda é a do `KitProvider` (real sem ela).",
      },
    },
  },
  render: () => (
    <div className="grid w-[48rem] max-w-full grid-cols-2 gap-6 border-y border-border py-4 sm:grid-cols-4">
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

export const ValorLongo = meta.story({
  name: "Valor longo",
  parameters: {
    docs: {
      description: {
        story:
          "Em cartões de 160px: a moeda desce de linha e o número fica inteiro; se nem o número cabe, ele corta com reticências e abre inteiro na dica, no mouse e no foco.",
      },
    },
  },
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

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`label`, `value` e `trend`, listadas em `metricParts`), somadas às do kit: aqui o rótulo vira caixa alta, o número cresce e o selo da variação fica quadrado. A raiz (o `dl`) segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Metric`); no conflito, vence a da instância. O contraste das classes trocadas é de quem as passa.",
      },
    },
  },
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
