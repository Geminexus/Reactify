import { Feature, featureParts, type FeatureProps } from "@geminexus/reactify";
import { BoxesIcon, PackageIcon, TruckIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import comLink from "../../../examples/feature/com-link.example.tsx?raw";
import comLista from "../../../examples/feature/com-lista.example.tsx?raw";
import comoFunciona from "../../../examples/feature/como-funciona.example.tsx?raw";
import cores from "../../../examples/feature/cores.example.tsx?raw";
import formas from "../../../examples/feature/formas.example.tsx?raw";
import grade from "../../../examples/feature/grade.example.tsx?raw";
import recursos from "../../../examples/feature/recursos.tsx?raw";

// O Uso desenha um recurso numa largura de coluna de grade.
function RecursoDoUso(props: Pick<FeatureProps, "layout" | "color" | "centered">) {
  return (
    <div className="w-72 max-w-full">
      <Feature
        {...props}
        icon={<TruckIcon aria-hidden />}
        title="Entregas rastreadas"
        description="Cada pedido com o status em tempo real."
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "Feature",
  slug: "feature",
  category: "apresentacao",
  summary:
    "Um recurso, benefício ou passo: ícone num quadro tonal, título e uma frase. Vários numa grade formam a seção de recursos.",
  thumbnail: (
    <div className="grid w-[30rem] grid-cols-3 gap-6">
      <Feature
        icon={<PackageIcon aria-hidden />}
        title="Pedidos"
        description="Do carrinho à entrega."
      />
      <Feature
        color="success"
        icon={<BoxesIcon aria-hidden />}
        title="Estoque"
        description="Saldo por depósito."
      />
      <Feature
        color="info"
        icon={<TruckIcon aria-hidden />}
        title="Entregas"
        description="Rotas e rastreio."
      />
    </div>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: RecursoDoUso,
    codeProps: {
      icon: "<TruckIcon aria-hidden />",
      title: '"Entregas rastreadas"',
      description: '"Cada pedido com o status em tempo real."',
    },
    controls: [
      { prop: "layout", kind: "segment", options: ["vertical", "horizontal"] },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "info", "success", "warning", "danger"],
        initial: "primary",
      },
      { prop: "centered", kind: "switch" },
    ],
  },
  api: ["Feature"],
  anatomy: {
    parts: featureParts,
    labels: {
      root: "Raiz",
      icon: "Quadro do ícone",
      body: "Coluna de texto",
      title: "Título (h2 a h6)",
      description: "Descrição",
      link: "Link do título (com href)",
    },
    render: (classNames) => (
      <div className="w-72 max-w-full">
        <Feature
          classNames={classNames}
          icon={<TruckIcon aria-hidden />}
          title="Entregas rastreadas"
          description="Cada pedido com o status em tempo real."
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Numa grade",
        text: "O uso mais comum: a lista de recursos numa `Grid`, que põe quantas colunas couberem. O `Feature` não tem moldura nem largura própria: ocupa a célula.",
        example: exampleRef(
          "feature-grade",
          { "grade.tsx": grade, "recursos.tsx": recursos },
          "wide",
        ),
      },
      {
        title: "Forma e alinhamento",
        text: '`layout` é <ApiValues of="Feature.layout" /> (padrão <ApiDefault of="Feature.layout" />): o ícone em cima ou ao lado do texto. `centered` centra o texto, e só vale no `vertical`. O ícone ao lado serve à lista em uma coluna; o centrado, a poucos itens com frase curta.',
        example: exampleRef("feature-formas", { "formas.tsx": formas }, "wide"),
      },
      {
        title: "Cor do ícone",
        text: '`color` pinta o quadro do ícone com um tom do kit ou uma cor CSS livre (padrão <ApiDefault of="Feature.color" />). Use o tom pelo significado, não para colorir a grade: uma seção de recursos fica melhor numa cor só.',
        example: exampleRef("feature-cores", { "cores.tsx": cores }, "wide"),
      },
      {
        title: "Com link",
        text: "Com `href`, o título vira link (pelo `linkRenderer` do `KitProvider`) e o bloco inteiro fica clicável; no hover, o título ganha o sublinhado e o ícone sobe um pouco. Dentro de um `Card`, a área de clique é o cartão todo.",
        example: exampleRef("feature-com-link", { "com-link.tsx": comLink }, "wide"),
      },
      {
        title: "Conteúdo a mais",
        text: "O `children` entra abaixo da descrição: uma lista do que o recurso cobre, um selo, um trecho de código.",
        example: exampleRef("feature-com-lista", { "com-lista.tsx": comLista }),
      },
    ],
    examples: [
      {
        title: "Como funciona, em três passos",
        text: "O `icon` aceita qualquer nó: aqui, o número do passo, num quadro redondo (`classNames.icon`) e no tom `neutral`. Com `centered`, os três passos leem como uma sequência.",
        example: exampleRef("feature-como-funciona", { "como-funciona.tsx": comoFunciona }, "wide"),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Tab"], action: "Com `href`, leva o foco ao link do título." }],
    notes: [
      'O título é um heading (`headingLevel`, padrão <ApiDefault of="Feature.headingLevel" />): um nível abaixo do título da seção em que a grade está.',
      "O quadro do ícone é decorativo (`aria-hidden`): o título diz o que o recurso é.",
      "Com `href`, há um link só, com o título como nome, e a área dele cobre o bloco; o anel de foco aparece em volta do bloco inteiro.",
      "Não ponha outro link nem botão dentro de um `Feature` com `href`: ele ficaria embaixo da área do link.",
    ],
  },
  related: ["Grid", "Section", "Card"],
  whenToUse:
    'Use para listar recursos, benefícios ou passos: a seção de recursos de uma página de apresentação, o "como funciona" de uma tela vazia, os módulos de um produto.\n\n- Para o bloco com moldura, mídia e ações, use o **Card** (ou o `Feature` dentro dele).\n- Para um número com variação, use a **Metric**.\n- Para uma lista de itens com ação por linha, use a **List**.',
});
