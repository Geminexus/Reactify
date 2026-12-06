import { Col, Row, type RowProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import colunas from "../../../examples/row/colunas.example.tsx?raw";
import container from "../../../examples/row/container.example.tsx?raw";
import formularioEResumo from "../../../examples/row/formulario-e-resumo.example.tsx?raw";
import lateralEConteudo from "../../../examples/row/lateral-e-conteudo.example.tsx?raw";
import painel from "../../../examples/row/painel.example.tsx?raw";
import produtos from "../../../examples/row/produtos.ts?raw";

// Um bloco de altura própria, para o `align` e o `justify` aparecerem.
function Bloco({ titulo, linhas }: { titulo: string; linhas: string[] }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border bg-card p-3 text-ui">
      <span className="font-semibold">{titulo}</span>
      {linhas.map((linha) => (
        <span key={linha} className="text-muted-foreground">
          {linha}
        </span>
      ))}
    </div>
  );
}

// O Uso desenha três colunas de alturas diferentes; o código mostra as `Col`.
function GradeDoUso({ gap, align, justify }: Pick<RowProps, "gap" | "align" | "justify">) {
  return (
    <Row gap={gap} align={align} justify={justify} className="w-full">
      <Col cols={4}>
        <Bloco titulo="Pedidos" linhas={["32 abertos"]} />
      </Col>
      <Col cols={3}>
        <Bloco titulo="Entregas" linhas={["18 em rota", "3 atrasadas"]} />
      </Col>
      <Col cols={3}>
        <Bloco titulo="Faturas" linhas={["9 a vencer", "2 vencidas", "1 contestada"]} />
      </Col>
    </Row>
  );
}

export default defineComponentDoc({
  name: "Row",
  slug: "row",
  category: "casca",
  summary:
    "Grade de 12 colunas: a `Row` é a linha, cada `Col` diz a largura por breakpoint, e o `Container` limita e centra a página.",
  thumbnail: (
    <Row gap="md" className="w-[22rem]">
      <Col cols={4}>
        <Bloco titulo="Pedidos" linhas={["32 abertos"]} />
      </Col>
      <Col cols={4}>
        <Bloco titulo="Entregas" linhas={["18 em rota"]} />
      </Col>
      <Col cols={4}>
        <Bloco titulo="Faturas" linhas={["9 a vencer"]} />
      </Col>
    </Row>
  ),
  thumbnailScale: 0.58,
  usage: {
    component: GradeDoUso,
    children: "<Col cols={4}>…</Col>\n  <Col cols={3}>…</Col>\n  <Col cols={3}>…</Col>",
    controls: [
      { prop: "gap", kind: "segment", options: ["none", "xs", "sm", "md", "lg", "xl"] },
      {
        prop: "align",
        kind: "segment",
        options: ["stretch", "start", "center", "end"],
      },
      {
        prop: "justify",
        kind: "segment",
        options: ["start", "center", "end", "between", "around"],
      },
    ],
  },
  api: ["Row", "Col", "Container"],
  members: [
    {
      name: "Col",
      text: 'A largura em doze avos vale do breakpoint dela para cima: `cols` (desde o celular), `sm`, `md`, `lg` e `xl`. Sem span, a coluna ocupa o que sobra; `cols="auto"` mede o conteúdo. `offset` e `order` também aceitam um valor por breakpoint. Abaixo de 768px (`md`), o rótulo fica sobre os campos e os botões perdem o deslocamento.',
      example: exampleRef("row-colunas", { "colunas.tsx": colunas }, "wide"),
    },
    {
      name: "Container",
      text: "Limita e centra o conteúdo: `full` ocupa tudo, `contained` (padrão) vai até 1152px e `narrow` até 768px, com as calhas laterais do kit (16px abaixo de `md`, 32px dele para cima). `gutters={false}` tira as calhas. O exemplo abre em `narrow`: num quadro mais estreito que 1152px, `contained` ocupa o mesmo que `full`. A `Page` já usa um por dentro.",
      example: exampleRef("row-container", { "container.tsx": container }, "wide"),
    },
  ],
  guide: {
    props: [
      {
        title: "Largura por breakpoint",
        text: "Lateral de filtros e conteúdo: abaixo de 768px (`md`), cada `Col` ocupa a linha inteira (`cols={12}`), com os filtros em cima; dele para cima, `md={3}` e `md={9}`. Uma `Row` dentro da `Col` faz a grade dos cartões: um por linha no celular e dois a partir de 640px (`sm`). Troque a largura do quadro para Celular.",
        example: exampleRef(
          "row-lateral-e-conteudo",
          { "lateral-e-conteudo.tsx": lateralEConteudo, "produtos.ts": produtos },
          "wide",
        ),
      },
      {
        title: "Espaço e alinhamento",
        text: '`gap` aceita um valor por breakpoint (`{ base: "sm", lg: "lg" }`: 8px no celular, 24px a partir de 1024px) e `{ x, y }` para um por eixo. `align` diz a altura das colunas: `stretch` (padrão) iguala os cartões da mesma linha; `start` deixa cada um na altura do conteúdo.',
        example: exampleRef("row-painel", { "painel.tsx": painel }, "wide"),
      },
    ],
    examples: [
      {
        title: "Formulário e resumo",
        text: "Pedido em duas colunas: o formulário com `lg={8}` e o resumo com `lg={4}`. Abaixo de 1024px (`lg`), o resumo desce para baixo do formulário; os campos de dentro ficam lado a lado a partir de 768px (`md`). Troque a entrega: o total muda.",
        example: exampleRef(
          "row-formulario-e-resumo",
          { "formulario-e-resumo.tsx": formularioEResumo },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    notes: [
      "A grade não tem papel nem foco: é só layout. A ordem de leitura e do Tab é a do código.",
      "`order` muda só a ordem visual; quem usa leitor de tela ou teclado segue o código. Prefira escrever as colunas na ordem em que fazem sentido lidas.",
      "Para uma lista de itens, troque a tag com `render={<ul />}` na `Row` e `render={<li />}` em cada `Col`.",
    ],
  },
  related: ["Stack", "SplitLayout", "Page"],
  whenToUse:
    "Use para colunas de largura definida que mudam por breakpoint: lateral e conteúdo, formulário e resumo, cartões de um painel.\n\n- Para empilhar ou enfileirar itens sem largura definida, prefira a **Stack**.\n- Para um conteúdo com uma lateral fixa (resumo, filtros), use o **SplitLayout**.",
});
