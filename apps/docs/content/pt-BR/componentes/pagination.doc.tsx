import {
  Pagination,
  paginationParts,
  type KitDensity,
  type PaginationLayout,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import densidade from "../../../examples/pagination/densidade.example.tsx?raw";
import janela from "../../../examples/pagination/janela.example.tsx?raw";
import layouts from "../../../examples/pagination/layouts.example.tsx?raw";
import listaDePedidos from "../../../examples/pagination/lista-de-pedidos.example.tsx?raw";
import pedidos from "../../../examples/pagination/pedidos.ts?raw";
import resumo from "../../../examples/pagination/resumo.example.tsx?raw";

// O Uso desenha 24 páginas na sétima; o código traz as props fixas e as dos controles.
function PaginasDoUso(props: {
  layout?: PaginationLayout;
  density?: KitDensity;
  showEdges?: boolean;
  disabled?: boolean;
}) {
  return <Pagination {...props} pageCount={24} defaultPage={7} />;
}

export default defineComponentDoc({
  name: "Pagination",
  slug: "pagination",
  category: "navegacao",
  summary:
    "Troca a página de uma lista longa. Mostra a janela de números na tela larga e “Página X de Y” no celular, com alvo de toque de 44px.",
  thumbnail: <Pagination pageCount={24} defaultPage={7} />,
  thumbnailScale: 0.65,
  usage: {
    component: PaginasDoUso,
    codeProps: { pageCount: "24", defaultPage: "7" },
    controls: [
      {
        prop: "layout",
        kind: "segment",
        options: ["numbers", "edges", "compact", "arrows"],
        initial: "numbers",
        initialIsDefault: true,
      },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      { prop: "showEdges", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["Pagination"],
  anatomy: {
    parts: paginationParts,
    labels: {
      first: "Primeira página",
      prev: "Página anterior",
      next: "Próxima página",
      last: "Última página",
      page: "Número de página",
      current: "Página atual",
      ellipsis: "Reticências",
      summary: "Resumo “X de Y” (celular)",
    },
    render: (classNames) => (
      <Pagination pageCount={24} defaultPage={7} showEdges classNames={classNames} />
    ),
  },
  guide: {
    props: [
      {
        title: "Layout",
        text: "`numbers` (o padrão) mostra a janela de números a partir de 640px (`sm`) de tela, quando ela cabe na largura da peça; abaixo disso, ou numa coluna estreita, só anterior, “Página X de Y” e próxima. `edges` traz primeira e última; `compact`, o resumo entre as setas; `arrows`, só as setas, com o resumo lido pelo leitor de tela.",
        example: exampleRef("pagination-layouts", { "layouts.tsx": layouts }, "wide"),
      },
      {
        title: "Janela de números",
        text: "`siblings` é quantas páginas aparecem de cada lado da atual, e `boundaries`, quantas ficam coladas em cada ponta (as duas valem 1). As reticências nunca escondem uma página só. `showEdges` põe « e » nas pontas.",
        example: exampleRef("pagination-janela", { "janela.tsx": janela }, "wide"),
      },
      {
        title: "Densidade e raio",
        text: "`density` dá a altura dos botões a partir de 640px (`sm`): 32, 36 ou 40px. Abaixo, o alvo de toque fica em 44px em qualquer densidade. `rounded` troca o raio.",
        example: exampleRef("pagination-densidade", { "densidade.tsx": densidade }, "wide"),
      },
    ],
    slots: [
      {
        title: "Resumo",
        text: "O slot `summary` troca o texto “X de Y” em todo layout que o mostra; recebe `{ page, pageCount }` e o padrão.",
        example: exampleRef("pagination-resumo", { "resumo.tsx": resumo }),
      },
    ],
    examples: [
      {
        title: "Lista de pedidos",
        text: "O `useCollection` corta a página e dá o `pageCount`; o `onPageChange` busca a página nova, e `disabled` trava os botões enquanto ela chega, com a atual ainda marcada. Abaixo de 768px (`mobile`), o `layout` vira `compact`.",
        example: exampleRef(
          "pagination-lista-de-pedidos",
          { "lista-de-pedidos.tsx": listaDePedidos, "pedidos.ts": pedidos },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa pelos botões, na ordem." },
      { keys: ["Enter", "Espaço"], action: "Vai à página do botão." },
    ],
    notes: [
      "A paginação é um `nav` com nome (“Paginação”).",
      'A página atual traz `aria-current="page"`; cada número tem nome (“Página 3”).',
      "As setas têm nome (“Página anterior”, “Próxima página”).",
      "Desabilitada, a página atual segue marcada e anunciada.",
    ],
  },
  related: ["DataTable", "List"],
  whenToUse:
    "Use quando a lista é longa e a pessoa precisa saber onde está ou voltar a uma página.\n\n- Numa tabela, a **DataTable** já traz a paginação no rodapé.\n- Para um feed que só desce, prefira carregar mais no fim.",
});
