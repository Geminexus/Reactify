import { Stats, statsParts, type StatsProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import formatos from "../../../examples/stats/formatos.example.tsx?raw";
import naColuna from "../../../examples/stats/na-coluna.example.tsx?raw";
import numeros from "../../../examples/stats/numeros.ts?raw";
import provaSocial from "../../../examples/stats/prova-social.example.tsx?raw";
import superficies from "../../../examples/stats/superficies.example.tsx?raw";

const items = [
  { id: "pedidos", value: 12480, label: "pedidos entregues", suffix: "+" },
  { id: "prazo", value: 0.984, format: "percent" as const, label: "entregas no prazo" },
  { id: "lojas", value: 320, label: "lojas na plataforma" },
];

// O Uso mostra três números da loja; os controles trocam a forma da faixa.
function NumerosDoUso(props: Omit<StatsProps, "items">) {
  return <Stats {...props} label="Números da plataforma" items={items} />;
}

export default defineComponentDoc({
  name: "Stats",
  slug: "stats",
  category: "apresentacao",
  summary:
    "A faixa de números de uma página de apresentação: pedidos entregues, entregas no prazo, avaliação. Cada número conta até o valor ao entrar na tela.",
  thumbnail: (
    <div className="w-[26rem]">
      <Stats animate={false} items={items} />
    </div>
  ),
  usage: {
    component: NumerosDoUso,
    codeProps: { items: "{numeros}" },
    controls: [
      { prop: "variant", kind: "segment", options: ["plain", "tonal", "outlined"] },
      { prop: "align", kind: "segment", options: ["center", "start"] },
      { prop: "size", kind: "segment", options: ["md", "lg"] },
      { prop: "dividers", kind: "switch", initial: true },
    ],
  },
  api: ["Stats"],
  anatomy: {
    parts: statsParts,
    labels: {
      list: "Lista dos números",
      item: "Número com o rótulo",
      value: "Valor",
      label: "Rótulo",
      description: "Descrição",
    },
    render: (classNames) => (
      <Stats
        animate={false}
        label="Números da plataforma"
        classNames={classNames}
        items={[
          { value: 12480, label: "pedidos entregues", description: "no último ano" },
          { value: 0.984, format: "percent", label: "entregas no prazo", description: "em 2026" },
        ]}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Números de uma página de apresentação",
        text: "O caso comum é uma linha: `items`, cada um com o `value` e o `label` que diz o que o número conta. O número sai no `locale` do `KitProvider` e conta do zero até o valor na primeira vez que entra na tela. Dentro de uma `Section`, o título dela apresenta a faixa; o `label` dá o nome da lista ao leitor de tela.",
        example: exampleRef(
          "stats-prova-social",
          { "prova-social.tsx": provaSocial, "numeros.ts": numeros },
          "wide",
        ),
      },
      {
        title: "Formato, prefixo, sufixo e descrição",
        text: 'Cada item escolhe o `format` (<ApiValues of="CountUp.format" />), com `fractionDigits` e `currency` quando precisa; o `percent` recebe a fração (0,062 vira 6,2%). `prefix` e `suffix` vão colados ao número, e a `description` é uma frase curta abaixo do rótulo.',
        example: exampleRef("stats-formatos", { "formatos.tsx": formatos }),
      },
      {
        title: "Superfície, alinhamento e tamanho",
        text: '`variant` é a superfície: <ApiValues of="Stats.variant" /> (`plain` fica sobre o fundo da seção). `align="start"` encosta cada número no começo, `size="lg"` aumenta o valor e `dividers={false}` tira os fios.',
        example: exampleRef("stats-superficies", {
          "superficies.tsx": superficies,
          "numeros.ts": numeros,
        }),
      },
      {
        title: "Colunas pela largura do contêiner",
        text: "A faixa se arruma pela largura de onde está, não pela da tela. Com quatro números (`columns={4}`, o padrão a partir de quatro itens): lado a lado a partir de 1024px de contêiner, dois a dois a partir de 640px e empilhados abaixo disso. Com três, lado a lado a partir de 768px; com dois, a partir de 640px. `columns` fixa quantos cabem por linha no contêiner largo.",
        example: exampleRef(
          "stats-na-coluna",
          { "na-coluna.tsx": naColuna, "numeros.ts": numeros },
          "wide",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "A faixa é uma lista de pares (`dl`): o leitor de tela lê o rótulo e o valor de cada número, com o valor final desde o primeiro desenho. Na tela o valor vem em cima; na leitura, depois do rótulo.",
      "Dê o `label` da lista, ou ponha a faixa numa `Section` com título: sem um dos dois, os números ficam sem contexto para quem navega por regiões.",
      "No movimento reduzido do sistema os valores aparecem prontos. `animate={false}` faz o mesmo sempre.",
      "A largura de cada número é a do valor final desde o início: nada em volta se mexe durante a contagem.",
      "O rótulo diz o que o número conta (“pedidos entregues”); o número sozinho não informa.",
    ],
  },
  related: ["CountUp", "Metric", "Section", "Feature"],
  whenToUse:
    "Use para a prova social de uma página de apresentação ou o resumo de um resultado: poucos números grandes, cada um com o que conta.\n\n- Para o indicador de um painel, com variação, gráfico, carregando e link, use a **Metric** numa `Grid`.\n- Para um número só no meio de um texto, use o **CountUp**.\n- Para muitos valores, use uma tabela ou a **DescriptionList**: mais de quatro números grandes disputam a atenção.",
});
