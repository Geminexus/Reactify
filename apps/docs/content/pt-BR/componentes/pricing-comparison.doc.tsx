import {
  PricingComparison,
  pricingComparisonParts,
  type PricingComparisonGroup,
  type PricingComparisonPlan,
  type PricingComparisonProps,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import celulaPropria from "../../../examples/pricing-comparison/celula-propria.example.tsx?raw";
import paginaDePrecos from "../../../examples/pricing-comparison/pagina-de-precos.example.tsx?raw";
import planosFonte from "../../../examples/pricing-comparison/planos.ts?raw";
import quatroPlanos from "../../../examples/pricing-comparison/quatro-planos.example.tsx?raw";
import tresPlanos from "../../../examples/pricing-comparison/tres-planos.example.tsx?raw";

const plans: PricingComparisonPlan[] = [
  { id: "essencial", name: "Essencial", price: 49, period: "/mês" },
  { id: "profissional", name: "Profissional", price: 129, period: "/mês", featured: true },
  { id: "rede", name: "Rede", price: 349, period: "/mês" },
];

const groups: PricingComparisonGroup[] = [
  {
    label: "Pedidos",
    features: [
      { label: "Lojas", values: { essencial: "1", profissional: "3", rede: "Ilimitadas" } },
      {
        label: "Conciliação de faturas",
        hint: "Cruza os pedidos pagos com as faturas emitidas.",
        values: { essencial: false, profissional: true, rede: true },
      },
    ],
  },
];

function ComparacaoDoUso(props: Pick<PricingComparisonProps, "stickyHeader">) {
  return (
    <PricingComparison {...props} label="Comparação dos planos" plans={plans} groups={groups} />
  );
}

export default defineComponentDoc({
  name: "PricingComparison",
  slug: "pricing-comparison",
  category: "apresentacao",
  summary:
    "A comparação dos planos linha a linha: planos nas colunas, recursos nas linhas, com sim e não, valor em texto e explicação por recurso.",
  thumbnail: (
    <div className="w-[44rem]">
      <PricingComparison
        label="Comparação dos planos"
        plans={plans}
        groups={groups}
        stickyHeader={false}
      />
    </div>
  ),
  thumbnailScale: 0.4,
  usage: {
    component: ComparacaoDoUso,
    codeProps: {
      label: '"Comparação dos planos"',
      plans: "plans",
      groups: "groups",
    },
    controls: [{ prop: "stickyHeader", kind: "switch", initial: true }],
  },
  api: ["PricingComparison"],
  anatomy: {
    parts: pricingComparisonParts,
    labels: {
      root: "Raiz (o contêiner que decide quantas colunas cabem)",
      switch: "Seletor de plano (só abaixo de 768px de contêiner)",
      table: "Tabela",
      plan: "Cabeçalho do plano (th de coluna)",
      planName: "Nome do plano",
      badge: "Selo do destaque",
      price: "Preço",
      planDescription: "Descrição do plano",
      action: "Botão do plano",
      group: "Título do grupo",
      feature: "Recurso (th de linha)",
      hint: "Botão da explicação",
      cell: "Valor do recurso no plano",
    },
    render: (classNames) => (
      <PricingComparison
        classNames={classNames}
        label="Comparação dos planos"
        stickyHeader={false}
        plans={[
          {
            ...plans[0]!,
            description: "Para a primeira loja.",
            action: (
              <button type="button" className="text-ui text-primary underline">
                Começar
              </button>
            ),
          },
          { ...plans[1]! },
        ]}
        groups={groups}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Planos, grupos e valores",
        text: "`plans` são as colunas e `groups` (ou `features`, sem título) são as linhas. Em cada recurso, `values` leva o valor por chave de plano: `true` e `false` viram o ícone com o texto lido, um texto aparece como veio (“Ilimitadas”, “Diário”) e o plano sem a chave conta como “não tem”. `hint` põe o “?” que explica o recurso. `featured` destaca a coluna do plano recomendado, como no `PricingCard`. A partir de 768px de contêiner todas as colunas aparecem; abaixo disso, um plano por vez, com o seletor acima da tabela: troque a largura do quadro para ver.",
        example: exampleRef(
          "pricing-comparison-tres-planos",
          { "tres-planos.tsx": tresPlanos, "planos.ts": planosFonte },
          "wide",
        ),
      },
      {
        title: "Quatro planos e rótulos longos",
        text: "Com mais colunas, cada uma fica mais estreita e o texto quebra em linhas, sem cortar. No celular a regra é a mesma: um plano por vez, e o seletor rola de lado quando os nomes não cabem. Sem `action`, o cabeçalho fica só com o nome, o preço e a descrição.",
        example: exampleRef(
          "pricing-comparison-quatro-planos",
          { "quatro-planos.tsx": quatroPlanos, "planos.ts": planosFonte },
          "wide",
        ),
      },
      {
        title: "Célula própria",
        text: "O slot `cell` recebe `{ plan, feature, value }` e o desenho padrão (`renderDefault`): troque só as células que pedem outra coisa. O slot `plan` faz o mesmo com o cabeçalho da coluna. `features` são recursos soltos, sem grupo.",
        example: exampleRef("pricing-comparison-celula-propria", {
          "celula-propria.tsx": celulaPropria,
          "planos.ts": planosFonte,
        }),
      },
    ],
    examples: [
      {
        title: "A página de preços",
        text: "Os `PricingCard` em cima, para a escolha rápida, e a comparação embaixo, para quem quer conferir linha a linha. Os cartões já trazem o botão de cada plano; a tabela fica só com o nome e o preço. Ao rolar, o cabeçalho dos planos fica preso no topo.",
        example: exampleRef(
          "pricing-comparison-pagina-de-precos",
          { "pagina-de-precos.tsx": paginaDePrecos, "planos.ts": planosFonte },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action:
          "Vai ao seletor de plano (quando ele aparece), aos botões dos planos e ao “?” de cada recurso com explicação.",
      },
      { keys: ["←", "→"], action: "No seletor, troca o plano à vista." },
      {
        keys: ["Enter", "Espaço"],
        action: "No “?”, abre e fecha a explicação; ela também abre só com o foco.",
      },
      { keys: ["Esc"], action: "Fecha a explicação aberta." },
    ],
    notes: [
      "É uma tabela de verdade: o `label` é a legenda (`caption`), cada plano é um cabeçalho de coluna e cada recurso, um cabeçalho de linha. O leitor de tela anuncia “Profissional, Conciliação de faturas: Incluído”.",
      "O sim e o não não dependem da cor nem do ícone: a célula traz o texto `messages.pricingComparisonIncluded` ou `messages.pricingComparisonNotIncluded` para o leitor de tela.",
      "Abaixo de 768px de contêiner, as colunas dos outros planos saem da tela e da árvore de acessibilidade; o seletor é um grupo com nome (`messages.pricingComparisonPlan`) e diz qual plano está marcado.",
      "O “?” é um botão com nome (“Sobre Conciliação de faturas”) e alvo de 44px no toque; a explicação abre no mouse, no foco e no toque.",
      "O selo do destaque é texto, lido junto do nome do plano.",
    ],
  },
  related: ["PricingCard", "Section", "DataTable"],
  whenToUse:
    "Use abaixo dos **PricingCard**, numa página de preços, para quem quer comparar os planos recurso a recurso.\n\n- Para a escolha rápida entre dois ou três planos, os **PricingCard** bastam.\n- Para dados do app (pedidos, clientes) com busca, ordem e página, use a **DataTable**.\n- Mais de quatro planos deixam as colunas estreitas demais: agrupe os planos ou mostre os menos usados em outra página.",
});
