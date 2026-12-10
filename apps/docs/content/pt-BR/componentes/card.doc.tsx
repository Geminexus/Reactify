import { Button, Card, cardParts, type CardProps } from "@geminexus/reactify";
import { ReceiptTextIcon, WarehouseIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cabecalho from "../../../examples/card/cabecalho.example.tsx?raw";
import carregando from "../../../examples/card/carregando.example.tsx?raw";
import clicavel from "../../../examples/card/clicavel.example.tsx?raw";
import conteiner from "../../../examples/card/conteiner.example.tsx?raw";
import gradeDeProdutos from "../../../examples/card/grade-de-produtos.example.tsx?raw";
import horizontal from "../../../examples/card/horizontal.example.tsx?raw";
import layoutPorBreakpoint from "../../../examples/card/layout-por-breakpoint.example.tsx?raw";
import metricas from "../../../examples/card/metricas.example.tsx?raw";
import midia from "../../../examples/card/midia.example.tsx?raw";
import productCard from "../../../examples/card/product-card.tsx?raw";
import { products } from "../../../examples/card/products";
import productsData from "../../../examples/card/products.ts?raw";
import secao from "../../../examples/card/secao.example.tsx?raw";
import slotsExample from "../../../examples/card/slots.example.tsx?raw";
import soConteudo from "../../../examples/card/so-conteudo.example.tsx?raw";
import vazio from "../../../examples/card/vazio.example.tsx?raw";
import variantes from "../../../examples/card/variantes.example.tsx?raw";

const stockActions = (
  <>
    <Button variant="text">Ver movimentações</Button>
    <Button variant="flat" color="primary">
      Repor estoque
    </Button>
  </>
);

// O Uso desenha o cartão do estoque; o código traz as props fixas e as dos controles.
function StockCard(
  props: Pick<CardProps, "variant" | "align" | "density" | "layout" | "prependIcon" | "loading">,
) {
  return (
    <Card
      {...props}
      className="w-full max-w-96"
      title="Estoque de canecas"
      subtitle="Atualizado há 2 horas"
      actions={stockActions}
    >
      <p className="text-ui tabular-nums">1.248 unidades no Depósito Sul</p>
    </Card>
  );
}

const mug = products[0];

export default defineComponentDoc({
  name: "Card",
  slug: "card",
  category: "contencao",
  summary:
    "Superfície de quadro com mídia, título, conteúdo e ações, empilhados ou lado a lado (`layout`), com cada região trocável por `slots`. Vira link inteiro com `href` (ou botão com `onClick`), ganha cor com `color`, centra com `align`, seção da página com `headingLevel` e contêiner de breakpoint com `breakpointsOf`.",
  thumbnail: (
    <Card
      className="w-56"
      media={<img src={mug.image} alt={mug.alt} className="aspect-video object-cover" />}
      title={mug.name}
      subtitle="214 em estoque"
      actions={
        <>
          <span className="me-auto text-title tabular-nums">R$ 39,90</span>
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        </>
      }
    />
  ),
  thumbnailScale: 0.45,
  usage: {
    component: StockCard,
    children: '<p className="text-ui tabular-nums">1.248 unidades no Depósito Sul</p>',
    codeProps: {
      title: '"Estoque de canecas"',
      subtitle: '"Atualizado há 2 horas"',
      actions:
        '<><Button variant="text">Ver movimentações</Button><Button variant="flat" color="primary">Repor estoque</Button></>',
    },
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["outlined", "flat", "tonal", "plain"],
        initial: "outlined",
      },
      {
        prop: "layout",
        kind: "segment",
        options: ["vertical", "horizontal"],
        initial: "vertical",
      },
      { prop: "align", kind: "segment", options: ["start", "center"], initial: "start" },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      {
        prop: "prependIcon",
        kind: "switch",
        on: { value: <WarehouseIcon aria-hidden />, code: "<WarehouseIcon aria-hidden />" },
      },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["Card"],
  anatomy: {
    parts: cardParts,
    labels: {
      media: "Mídia de ponta a ponta",
      header: "Cabeçalho",
      prependIcon: "Ícone do título",
      title: "Título",
      subtitle: "Linha de apoio",
      headerActions: "Ações do cabeçalho",
      body: "Corpo (o conteúdo)",
      actions: "Rodapé com as ações",
      loader: "Barra do carregando (com `loading`)",
    },
    render: (classNames) => (
      <Card
        className="w-80"
        media={<img src={mug.image} alt={mug.alt} className="aspect-video object-cover" />}
        prependIcon={<ReceiptTextIcon aria-hidden />}
        title="Caneca de cerâmica"
        subtitle="Cozinha · CAN-350"
        headerActions={
          <Button variant="text" size="sm">
            Editar
          </Button>
        }
        actions={
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        }
        classNames={classNames}
      >
        <p className="text-ui tabular-nums">R$ 39,90 · 214 em estoque</p>
      </Card>
    ),
  },
  guide: {
    props: [
      {
        title: "Só conteúdo",
        text: "Toda prop do `Card` é opcional. Sem `title`, `subtitle`, `headerActions` nem `prependIcon`, o cabeçalho não aparece; sem `actions`, o rodapé também não. Fica a superfície em volta do `children`.",
        example: exampleRef("card-so-conteudo", { "so-conteudo.tsx": soConteudo }),
      },
      {
        title: "Variante",
        text: 'O padrão é <ApiDefault of="Card.variant" />, a folha com fio; `flat` é a folha sem fio; `tonal`, o papel batido; `plain` tira superfície, fio e padding.',
        example: exampleRef("card-variantes", { "variantes.tsx": variantes }, "wide"),
      },
      {
        title: "Mídia",
        text: "`media` leva a imagem de ponta a ponta acima do cabeçalho: a margem negativa e o raio do topo ficam com o kit, em qualquer densidade. A proporção fica com a imagem (`aspect-video object-cover`).",
        example: exampleRef("card-midia", {
          "midia.tsx": midia,
          "product-card.tsx": productCard,
          "products.ts": productsData,
        }),
      },
      {
        title: "Horizontal",
        text: 'O padrão, <ApiDefault of="Card.layout" />, empilha as regiões; `layout="horizontal"` põe a mídia à esquerda, com a altura do cartão, o cabeçalho e o conteúdo no centro e as ações à direita, uma embaixo da outra, com a última (a principal) embaixo, na ordem do Tab. Aqui ele vale a partir de 640px de cartão (`breakpointsOf="container"` com `{ base: "vertical", sm: "horizontal" }`): numa coluna estreita, na tela larga ou no celular, o cartão empilha. Lado a lado, o centro pede ao menos 14rem; sem largura para ele e as ações, as ações descem para baixo do conteúdo. Na imagem, só `object-cover`; a largura da mídia vem de `--card-media-width`.',
        example: exampleRef(
          "card-horizontal",
          { "horizontal.tsx": horizontal, "products.ts": productsData },
          "wide",
        ),
      },
      {
        title: "Layout pela largura do cartão",
        text: 'Com `breakpointsOf="container"`, o `layout` por breakpoint segue a largura do cartão, não a da tela: `{ base: "vertical", sm: "horizontal" }` deixa o de cima lado a lado (a partir de 640px de cartão, `sm`) e o estreito, empilhado, na mesma tela. O layout em vigor sai em `data-layout`.',
        example: exampleRef(
          "card-layout-por-breakpoint",
          { "layout-por-breakpoint.tsx": layoutPorBreakpoint, "products.ts": productsData },
          "wide",
        ),
      },
      {
        title: "Ícone e ações no cabeçalho",
        text: "`prependIcon` põe o ícone numa caixa tonal à frente do título, e `headerActions` alinha as ações a ele, à direita a partir de 640px de tela (`sm`); abaixo, elas descem para baixo do título.",
        example: exampleRef("card-cabecalho", { "cabecalho.tsx": cabecalho }),
      },
      {
        title: "Cartão clicável",
        text: "Com `href`, o título vira o link e se estica sobre o cartão: clicar em qualquer ponto abre o produto, e o foco desenha o anel no cartão inteiro. `actions` e `headerActions` ficam acima do link e fazem a própria ação. Exige `title`.",
        example: exampleRef("card-clicavel", {
          "clicavel.tsx": clicavel,
          "products.ts": productsData,
        }),
      },
      {
        title: "Carregando",
        text: "Clique em Atualizar: `loading` corre a barra no topo e marca `aria-busy`, e o número anterior fica à mostra até o novo chegar. `slotProps.progress` ajusta a barra (`size`, `color`, classes).",
        example: exampleRef("card-carregando", { "carregando.tsx": carregando }),
      },
      {
        title: "Breakpoints do cartão",
        text: 'Com `breakpointsOf="container"`, os valores por breakpoint do conteúdo seguem a largura do cartão, não a da tela: no de cima, resumo e ações ficam lado a lado a partir de 640px de cartão (`sm`); no estreito, um embaixo do outro. Use quando a largura vem do pai.',
        example: exampleRef("card-conteiner", { "conteiner.tsx": conteiner }, "wide"),
      },
      {
        title: "Seção sem quadro",
        text: 'Com `variant="plain"` e `headingLevel`, o cartão é uma seção da página: a raiz vira `<section>` nomeada pelo título. O fio entre as seções fica no `className` de quem as empilha.',
        example: exampleRef("card-secao", { "secao.tsx": secao }, "wide"),
      },
    ],
    slots: [
      {
        title: "Trocar uma região",
        text: 'O cartão é um esqueleto: `slots` troca o conteúdo de uma região (<ApiSlots of="Card" />) e mantém a caixa dela, com o lugar dela no layout. Em função, o slot recebe a prop da região e o padrão (`renderDefault`), para embrulhá-lo; aqui, o título ganha o estado e o rodapé, o total. Com `null`, a região sai.',
        example: exampleRef("card-slots", { "slots.tsx": slotsExample }),
      },
    ],
    examples: [
      {
        title: "Grade de produtos",
        text: "Cada produto num cartão com a foto no topo, que leva à página dele. A grade põe quantas colunas de ao menos 14rem couberem, sem breakpoint; o rodapé desce até a base (`classNames.actions`), e preço e ação alinham entre os cartões.",
        example: exampleRef(
          "card-grade-de-produtos",
          {
            "grade-de-produtos.tsx": gradeDeProdutos,
            "product-card.tsx": productCard,
            "products.ts": productsData,
          },
          "wide",
        ),
      },
      {
        title: "Cartões de métrica",
        text: "O resumo de uma área: o ícone e o link do relatório no cabeçalho, e a `Metric` no conteúdo, com a variação dita em texto.",
        example: exampleRef("card-metricas", { "metricas.tsx": metricas }, "wide"),
      },
      {
        title: "Vazio",
        text: "Sem itens, o cartão explica o que falta e oferece a ação que resolve, em vez de ficar em branco.",
        example: exampleRef("card-vazio", { "vazio.tsx": vazio }),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "No cartão clicável, leva ao link (o título) e depois às ações." },
      { keys: ["Enter"], action: "No link do cartão, abre o destino." },
    ],
    notes: [
      "Com `href`, o cartão é um link só, nomeado pelo título; as ações não entram nele.",
      "Com `headingLevel`, a raiz é uma `region` nomeada pelo título, no nível de heading dado. Sem ele, o cartão não vira landmark: seis cartões numa grade não viram seis regiões.",
      "O carregando marca `aria-busy` e anuncia a barra como Carregando.",
      "A imagem da mídia precisa de `alt`; a decorativa leva `alt` vazio.",
    ],
  },
  related: ["Metric", "List"],
  whenToUse:
    'Use para o resumo de um recurso, um grupo de campos, um bloco de detalhe ou a vitrine de itens com imagem.\n\n- Para item de lista clicável, use a **List**.\n- Para dividir a página em blocos sem quadro, use `variant="plain"` com `headingLevel`.\n- Cartão dentro de cartão, não: separe por fio ou espaço.',
});
