import { Sparkline, sparklineParts, type SparklineProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import corEUltimoPonto from "../../../examples/sparkline/cor-e-ultimo-ponto.example.tsx?raw";
import desenhos from "../../../examples/sparkline/desenhos.example.tsx?raw";
import eixo from "../../../examples/sparkline/eixo.example.tsx?raw";
import painelDeVendas from "../../../examples/sparkline/painel-de-vendas.example.tsx?raw";
import series from "../../../examples/sparkline/series.ts?raw";
import vendasPorProduto from "../../../examples/sparkline/vendas-por-produto.example.tsx?raw";

const ordersPerDay = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];

// O Uso desenha a série de pedidos numa largura de cartão.
function PedidosPorDia(props: Omit<SparklineProps, "data" | "label">) {
  return (
    <div className="w-56 max-w-full">
      <Sparkline {...props} data={ordersPerDay} label="Pedidos nos últimos 14 dias" />
    </div>
  );
}

export default defineComponentDoc({
  name: "Sparkline",
  slug: "sparkline",
  category: "dados",
  summary:
    "Gráfico pequeno, sem eixos, que mostra a tendência de um número: em linha, área ou barras, na largura do contêiner.",
  thumbnail: (
    <div className="flex w-64 flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <span className="text-meta text-muted-foreground">Pedidos nos últimos 14 dias</span>
      <Sparkline data={ordersPerDay} type="area" height={48} showLast animate={false} />
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: PedidosPorDia,
    codeProps: { data: "ordersPerDay", label: '"Pedidos nos últimos 14 dias"' },
    controls: [
      { prop: "type", kind: "segment", options: ["line", "area", "bar"] },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "success", "warning", "danger", "neutral"],
        initial: "primary",
      },
      { prop: "smooth", kind: "switch", initial: true },
      { prop: "showLast", kind: "switch" },
    ],
  },
  api: ["Sparkline"],
  anatomy: {
    parts: sparklineParts,
    labels: {
      chart: "Gráfico",
      line: "Linha",
      area: "Área",
      bar: "Barra",
      dot: "Último ponto",
    },
    render: (classNames) => (
      <div className="w-56">
        <Sparkline
          data={ordersPerDay}
          type="area"
          height={48}
          showLast
          animate={false}
          label="Pedidos nos últimos 14 dias"
          classNames={classNames}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Linha, área e barras",
        text: '`type` é <ApiValues of="Sparkline.type" /> (padrão <ApiDefault of="Sparkline.type" />). A linha mostra o rumo; a área dá peso ao volume; as barras servem a contagens por período, com a última (a de agora) em destaque. A largura é a do contêiner e a altura vem de `height`, em px.',
        example: exampleRef("sparkline-desenhos", {
          "desenhos.tsx": desenhos,
          "series.ts": series,
        }),
      },
      {
        title: "Cor e último ponto",
        text: "`color` é um tom do kit ou uma cor CSS: use o tom pelo significado (alta boa em `success`, atenção em `warning`), não para enfeitar. `showLast` marca o valor mais novo com um disco, na linha e na área.",
        example: exampleRef("sparkline-cor-e-ultimo-ponto", {
          "cor-e-ultimo-ponto.tsx": corEUltimoPonto,
          "series.ts": series,
        }),
      },
      {
        title: "O eixo",
        text: "Sem `min` e `max`, o eixo vai do menor ao maior valor da série, o que amplia a variação (nas barras, o piso é o zero). Quando a escala tem limites conhecidos, como uma porcentagem, passe os dois: o desenho deixa de exagerar.",
        example: exampleRef("sparkline-eixo", { "eixo.tsx": eixo }),
      },
    ],
    examples: [
      {
        title: "Painel de vendas",
        text: 'A `Metric` desenha a série sozinha com `sparkline`, na cor da variação: verde na direção boa (`delta.goodWhen`), vermelho na ruim e a primária sem ela. `size="lg"` dá o número de destaque.',
        example: exampleRef(
          "sparkline-painel-de-vendas",
          { "painel-de-vendas.tsx": painelDeVendas, "series.ts": series },
          "wide",
        ),
      },
      {
        title: "Vendas por produto",
        text: "Numa coluna `custom` da `DataTable`, um gráfico de 24px por linha compara o rumo dos produtos de relance. Cada um leva o `label` com o nome do produto.",
        example: exampleRef(
          "sparkline-vendas-por-produto",
          { "vendas-por-produto.tsx": vendasPorProduto, "series.ts": series },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    notes: [
      'Com `label`, a peça é uma imagem (`role="img"`) cujo nome é o rótulo seguido do resumo da série: primeiro e último valor, mínimo e máximo, no `format` pedido.',
      "Sem `label`, é decorativa (`aria-hidden`): use assim só quando o número e a variação ao lado já dizem o essencial, como na `Metric`.",
      "A cor nunca é o único sinal: a tendência está no desenho, e o resumo lido traz os valores.",
      "No movimento reduzido, a linha já nasce desenhada.",
    ],
  },
  related: ["Metric", "Progress", "DataTable"],
  whenToUse:
    "Use para mostrar o rumo de um número num espaço pequeno: ao lado de uma métrica, numa célula de tabela, num cartão.\n\n- Não tem eixos, legenda nem dica por ponto: para ler valores exatos, use uma tabela ou um gráfico completo.\n- Para o andamento de uma tarefa, use o **Progress**.\n- Para o número com a variação, use a **Metric** com `sparkline`.",
});
