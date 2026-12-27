import { Metric, metricParts, type MetricProps } from "@geminexus/reactify";
import { WalletIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import formatos from "../../../examples/metric/formatos.example.tsx?raw";
import linkECarregando from "../../../examples/metric/link-e-carregando.example.tsx?raw";
import painelDeVendas from "../../../examples/metric/painel-de-vendas.example.tsx?raw";
import rotuloPlural from "../../../examples/metric/rotulo-plural.example.tsx?raw";
import variacao from "../../../examples/metric/variacao.example.tsx?raw";

const revenueDelta = {
  value: 0.12,
  format: "percent",
  label: "vs. novembro",
  goodWhen: "up",
} satisfies MetricProps["delta"];

// O Uso desenha a receita do mês; o código mostra só as props dos controles.
function RevenueOfUsage(props: Pick<MetricProps, "format" | "loading" | "prependIcon" | "delta">) {
  return (
    <Metric
      {...props}
      className="w-64 rounded-lg border border-border bg-card p-4"
      label="Receita no mês"
      value={48_200}
    />
  );
}

export default defineComponentDoc({
  name: "Metric",
  slug: "metric",
  category: "dados",
  summary:
    "Um número com nome, em algarismos tabulares, com a variação contra o período anterior dita em texto e não só na cor.",
  thumbnail: (
    <Metric
      className="w-60 rounded-lg border border-border bg-card p-4"
      label="Receita no mês"
      value={48_200}
      format="currency"
      prependIcon={<WalletIcon aria-hidden />}
      delta={revenueDelta}
    />
  ),
  thumbnailScale: 0.85,
  usage: {
    component: RevenueOfUsage,
    codeProps: { label: '"Receita no mês"', value: "48200" },
    controls: [
      {
        prop: "format",
        kind: "segment",
        options: ["integer", "currency", "compact"],
        initial: "currency",
      },
      {
        prop: "prependIcon",
        kind: "switch",
        initial: true,
        on: { value: <WalletIcon aria-hidden />, code: "<WalletIcon aria-hidden />" },
      },
      {
        prop: "delta",
        kind: "switch",
        initial: true,
        on: {
          value: revenueDelta,
          code: '{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }',
        },
      },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["Metric"],
  anatomy: {
    parts: metricParts,
    labels: {
      label: "Rótulo",
      value: "Valor",
      trend: "Selo da variação",
      icon: "Ícone do rótulo",
    },
    render: (classNames) => (
      <Metric
        className="w-64"
        label="Receita no mês"
        value={48_200}
        format="currency"
        prependIcon={<WalletIcon aria-hidden />}
        delta={revenueDelta}
        classNames={classNames}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Formatos",
        text: "`format` usa os formatos da coluna `number` da `DataTable`, no `locale` e na `currency` do `KitProvider`: `percent` recebe a fração (0,0425 vira 4,25%), `duration` recebe milissegundos e `compact` abrevia a partir de 10 mil. `fractionDigits` fixa as casas de `decimal` e `percent`. `currency` dá a moeda própria do valor (`USD`) quando ela difere da do provider, e vale também na variação. O slot `value` troca o conteúdo do número (some uma unidade) e o `trend`, o do selo da variação; ambos recebem `renderDefault`, e sem ele no `trend` a leitura da variação fica com o app (`spoken`).",
        example: exampleRef("metric-formatos", { "formatos.tsx": formatos }, "wide"),
      },
      {
        title: "Variação",
        text: "`delta` compara com o período anterior. `goodWhen` diz qual direção é boa: pedidos melhoram para cima e tempo de atendimento, para baixo; sem ele, o selo fica neutro. A seta e o sinal acompanham a cor, e o leitor de tela ouve aumento ou queda.",
        example: exampleRef("metric-variacao", { "variacao.tsx": variacao }, "wide"),
      },
      {
        title: "Rótulo no plural",
        text: "O `label` aceita as formas do plural, escolhidas pelo `value`: `one` para 1 e `other` para o resto. Em pt-BR o 0 cai em `one`; passe a chave `0` quando o zero pode aparecer. Sem valor ou carregando, vale `other`. Sem `#`: o número já aparece como valor.",
        example: exampleRef("metric-rotulo-plural", { "rotulo-plural.tsx": rotuloPlural }, "wide"),
      },
      {
        title: "Link e carregando",
        text: "Com `href`, a métrica inteira vira link (pelo `linkRenderer` do `KitProvider`), com a seta ao lado do rótulo. `loading` troca o número e a variação por esqueleto e mantém o rótulo. Clique em Atualizar.",
        example: exampleRef(
          "metric-link-e-carregando",
          { "link-e-carregando.tsx": linkECarregando },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Painel de vendas",
        text: "Cada métrica num cartão (a borda e o espaço no `className`), numa grade de colunas de ao menos 13rem: cabem quantas a largura deixar, sem breakpoint. A receita em moeda tem a variação em porcentagem, num `format` próprio. Valor longo quebra só no espaço, e o número que nem assim cabe corta e abre inteiro na dica.",
        example: exampleRef(
          "metric-painel-de-vendas",
          { "painel-de-vendas.tsx": painelDeVendas },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Tab"], action: "Leva ao link da métrica, quando há `href`." }],
    notes: [
      "A métrica é uma lista de definição (`dl`): o rótulo é o termo e o valor, a definição.",
      "A variação é lida em palavras (aumento de 12%, queda de R$ 1,25, sem variação), não só pela cor.",
      "O carregando anuncia Carregando com o nome da métrica.",
      "O `label` aceita um nó (selo, ênfase): passe `textValue` com o texto, que dá o nome do link e do carregando.",
      "Valor ausente aparece como — e é lido como sem valor.",
    ],
  },
  related: ["DataTable"],
  whenToUse:
    "Use para o resumo de uma área: pedidos no período, receita, tempo médio de atendimento.\n\n- Para série no tempo, use um gráfico.\n- Para número dentro de uma tabela, use a coluna `number` da **DataTable**.",
});
