import { SplitLayout, splitLayoutParts, type SplitLayoutProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import escopoDoPainel from "../../../examples/split-layout/escopo-do-painel.example.tsx?raw";
import filtrosAEsquerda from "../../../examples/split-layout/filtros-a-esquerda.example.tsx?raw";
import historicoDaFatura from "../../../examples/split-layout/historico-da-fatura.example.tsx?raw";
import pedido from "../../../examples/split-layout/pedido.ts?raw";
import pedidoComResumo from "../../../examples/split-layout/pedido-com-resumo.example.tsx?raw";

function Itens() {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-3 text-ui">
      <span className="font-semibold">Itens do pedido 4F2A9C</span>
      <span className="text-muted-foreground">Arroz tipo 1, 5 kg × 20</span>
      <span className="text-muted-foreground">Café torrado e moído, 500 g × 12</span>
      <span className="text-muted-foreground">Leite integral, 1 l × 48</span>
    </div>
  );
}

function Resumo() {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border bg-card p-3 text-ui">
      <span className="font-semibold">Resumo</span>
      <span className="text-muted-foreground tabular-nums">Total R$ 1.304,80</span>
    </div>
  );
}

// O Uso desenha um pedido com o resumo ao lado; o código mostra só as props dos controles.
function PedidoDoUso(props: Pick<SplitLayoutProps, "asideSide" | "stackBelow" | "asideWidth">) {
  return (
    <SplitLayout {...props} asideLabel="Resumo do pedido" aside={<Resumo />}>
      <Itens />
    </SplitLayout>
  );
}

export default defineComponentDoc({
  name: "SplitLayout",
  slug: "split-layout",
  category: "casca",
  summary:
    "Conteúdo e uma lateral de largura fixa, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar.",
  // Abaixo de 640px (`sm`) de tela, a miniatura também empilha: é o que a peça faz.
  thumbnail: (
    <SplitLayout
      stackBelow="sm"
      asideWidth="48"
      asideLabel="Resumo do pedido"
      aside={<Resumo />}
      className="w-[32rem]"
    >
      <Itens />
    </SplitLayout>
  ),
  thumbnailScale: 0.45,
  usage: {
    component: PedidoDoUso,
    children: "<ItensDoPedido />",
    // `aside` é obrigatória: o código copiado desenha a lateral do preview.
    codeProps: { aside: "<ResumoDoPedido />", asideLabel: '"Resumo do pedido"' },
    controls: [
      { prop: "asideSide", kind: "segment", options: ["end", "start"] },
      { prop: "asideWidth", kind: "segment", options: ["64", "80", "30%"], initial: "64" },
      { prop: "stackBelow", kind: "segment", options: ["sm", "md", "lg", "xl"], initial: "sm" },
    ],
  },
  api: ["SplitLayout"],
  anatomy: {
    parts: splitLayoutParts,
    labels: { main: "Conteúdo", aside: "Lateral" },
    render: (classNames) => (
      <SplitLayout
        classNames={classNames}
        stackBelow="sm"
        asideWidth="48"
        asideLabel="Resumo do pedido"
        aside={<Resumo />}
        className="w-[32rem] max-w-full"
      >
        <Itens />
      </SplitLayout>
    ),
  },
  guide: {
    props: [
      {
        title: "Lado preso",
        text: '`sticky="end"` prende a lateral enquanto o conteúdo rola; `sticky="start"` prende o conteúdo. Vale a partir do `stackBelow` (aqui `md`, 768px; o padrão é `lg`, 1024px): abaixo dele as colunas empilham, com a lateral depois do conteúdo, e nada fica preso. Role os itens.',
        example: exampleRef(
          "split-layout-pedido-com-resumo",
          { "pedido-com-resumo.tsx": pedidoComResumo, "pedido.ts": pedido },
          "app",
        ),
      },
      {
        title: "Escopo do painel",
        text: 'Cada painel é contêiner de breakpoint: a `Row`, a `Stack` e o `hide` de dentro seguem a largura do painel, não a da tela. Os cartões só ficam dois por linha quando o conteúdo passa de 768px (`md`), e as métricas da lateral de 320px seguem empilhadas. Troque para "da tela" (`breakpointsOf="screen"`) e veja tudo se espremer.',
        example: exampleRef(
          "split-layout-escopo-do-painel",
          { "escopo-do-painel.tsx": escopoDoPainel },
          "wide",
        ),
      },
      {
        title: "Lateral à esquerda",
        text: '`asideSide="start"` põe a lateral antes do conteúdo só no visual: no código, na leitura e no Tab, o conteúdo vem primeiro. `asideWidth` aceita um token de espaço (`"64"`, 16rem) ou um valor CSS (`"30%"`), e `stackBelow="md"` deixa lado a lado já a partir de 768px.',
        example: exampleRef(
          "split-layout-filtros-a-esquerda",
          { "filtros-a-esquerda.tsx": filtrosAEsquerda },
          "wide",
        ),
      },
      {
        title: "Preencher a altura",
        text: "`fill` ocupa a altura do pai e, a partir do `stackBelow` (aqui `md`, 768px), cada painel rola sozinho: rolar o histórico não move os itens. Abaixo dele, empilha e quem rola é a página.",
        example: exampleRef(
          "split-layout-historico-da-fatura",
          { "historico-da-fatura.tsx": historicoDaFatura, "pedido.ts": pedido },
          "app",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action:
          "Para no painel que rola por dentro (preso e mais alto que a vista, ou com `fill`), para rolar pelas setas.",
      },
      { keys: ["↑", "↓"], action: "Rolam o painel focado." },
    ],
    notes: [
      'A lateral é um `aside` (região complementar) com o nome de `asideLabel`; dê um nome que diga o que ela tem ("Resumo do pedido").',
      'O conteúdo vem sempre antes da lateral no código: com `asideSide="start"`, só a posição na tela muda.',
      'O conteúdo que rola por dentro vira uma região com o nome de `mainLabel` (padrão: "Conteúdo principal").',
    ],
  },
  related: ["Row", "Page", "Drawer"],
  whenToUse:
    "Use para o detalhe de um registro com o resumo ao lado (pedido, cliente, fatura) ou para resultados com filtros à vista.\n\n- Para colunas da mesma importância, prefira a **Row** com **Col**.\n- Para um painel que abre por cima, use a **Drawer**.",
});
