import { Grid, type GridProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import catalogo from "../../../examples/grid/catalogo.example.tsx?raw";
import espaco from "../../../examples/grid/espaco.example.tsx?raw";
import fitEFill from "../../../examples/grid/fit-e-fill.example.tsx?raw";
import gridOuRow from "../../../examples/grid/grid-ou-row.example.tsx?raw";
import larguraMinima from "../../../examples/grid/largura-minima.example.tsx?raw";
import painelEstreito from "../../../examples/grid/painel-estreito.example.tsx?raw";
import productCard from "../../../examples/grid/product-card.tsx?raw";
import products from "../../../examples/grid/products.ts?raw";
import tetoDeColunas from "../../../examples/grid/teto-de-colunas.example.tsx?raw";

const categorias = [
  { nome: "Cozinha", produtos: "128 produtos" },
  { nome: "Iluminação", produtos: "46 produtos" },
  { nome: "Viagem", produtos: "73 produtos" },
  { nome: "Papelaria", produtos: "210 produtos" },
  { nome: "Áudio", produtos: "39 produtos" },
];

function Categorias() {
  return categorias.map((categoria) => (
    <div
      key={categoria.nome}
      className="flex flex-col rounded-md border border-border bg-card px-3 py-2 text-ui"
    >
      <span className="font-semibold">{categoria.nome}</span>
      <span className="text-muted-foreground">{categoria.produtos}</span>
    </div>
  ));
}

// O Uso desenha cinco categorias; o código mostra só as props dos controles.
function GradeDeCategorias(props: Pick<GridProps, "fit" | "gap" | "maxColumns">) {
  return (
    <Grid {...props} minItemWidth={9} className="w-full">
      <Categorias />
    </Grid>
  );
}

export default defineComponentDoc({
  name: "Grid",
  slug: "grid",
  category: "casca",
  summary:
    "Grade que põe quantas colunas couberem com a largura mínima pedida, sem breakpoint, seguindo o espaço que tem.",
  thumbnail: (
    <div className="w-80">
      <Grid minItemWidth={8} gap="sm">
        <Categorias />
      </Grid>
    </div>
  ),
  thumbnailScale: 0.7,
  usage: {
    component: GradeDeCategorias,
    codeProps: { minItemWidth: "9" },
    children: "<Categoria />\n  <Categoria />\n  <Categoria />",
    controls: [
      { prop: "fit", kind: "segment", options: ["fit", "fill"] },
      { prop: "gap", kind: "segment", options: ["none", "xs", "sm", "md", "lg", "xl"] },
      { prop: "maxColumns", kind: "switch", on: { value: 2, code: "2" } },
    ],
  },
  api: ["Grid"],
  guide: {
    props: [
      {
        title: "Largura mínima",
        text: '`minItemWidth` é a menor largura de um item (padrão <ApiDefault of="Grid.minItemWidth" />): a grade põe quantas colunas couberem com ao menos essa largura e divide a sobra entre elas. Número é rem; texto, qualquer comprimento CSS. Num espaço mais estreito que a largura mínima, fica uma coluna só, sem estouro.',
        example: exampleRef("grid-largura-minima", { "largura-minima.tsx": larguraMinima }, "wide"),
      },
      {
        title: "Fit e fill",
        text: '`fit` é <ApiValues of="Grid.fit" /> (padrão <ApiDefault of="Grid.fit" />). A diferença só aparece com poucos itens: `fit` estica os que há até ocupar a linha; `fill` mantém a largura das colunas, e dois cartões não viram duas metades da tela.',
        example: exampleRef(
          "grid-fit-e-fill",
          { "fit-e-fill.tsx": fitEFill, "product-card.tsx": productCard, "products.ts": products },
          "wide",
        ),
      },
      {
        title: "Teto de colunas",
        text: "`maxColumns` limita as colunas, por mais larga que a grade fique: quatro planos em 2 × 2, e não numa linha só. Abaixo do teto, a grade segue a largura mínima.",
        example: exampleRef(
          "grid-teto-de-colunas",
          { "teto-de-colunas.tsx": tetoDeColunas },
          "wide",
        ),
      },
      {
        title: "Espaço",
        text: '`gap` usa a escala de espaço do kit (padrão <ApiDefault of="Grid.gap" />). Um token vale para os dois eixos; `{ x, y }` dá um por eixo.',
        example: exampleRef("grid-espaco", { "espaco.tsx": espaco }, "wide"),
      },
    ],
    examples: [
      {
        title: "Catálogo de produtos",
        text: "A forma mais comum: cartões iguais, com uma largura mínima. Troque a largura do quadro para Tablet e Celular e veja as colunas mudarem sem nenhum breakpoint no código.",
        example: exampleRef(
          "grid-catalogo",
          { "catalogo.tsx": catalogo, "product-card.tsx": productCard, "products.ts": products },
          "wide",
        ),
      },
      {
        title: "Dentro de um painel estreito",
        text: "A grade mede o espaço que tem, não a tela. A mesma `minItemWidth` abre várias colunas na área principal e uma só dentro do cartão da lateral.",
        example: exampleRef(
          "grid-painel-estreito",
          {
            "painel-estreito.tsx": painelEstreito,
            "product-card.tsx": productCard,
            "products.ts": products,
          },
          "wide",
        ),
      },
      {
        title: "Grid ou Row e Col",
        text: "Itens iguais, em quantas colunas couberem, são da `Grid`. Áreas com proporção fixa (o conteúdo em 8 de 12 e o resumo em 4) são da `Row` com `Col`, que troca a divisão por breakpoint. As duas se combinam: a `Grid` vive dentro de uma `Col`.",
        example: exampleRef("grid-grid-ou-row", { "grid-ou-row.tsx": gridOuRow }, "wide"),
      },
    ],
  },
  a11y: {
    notes: [
      "A grade é só layout: um `div` sem papel. A ordem de leitura e de Tab é a ordem dos filhos no código, linha a linha.",
      'Para uma lista de itens (produtos, pedidos), dê a semântica nos filhos ou em volta: a grade repassa as props nativas (`role="list"` na raiz e `role="listitem"` em cada item).',
      "Com zoom ou fonte ampliada, cabem menos colunas e os itens descem de linha: nada é cortado nem rola de lado.",
    ],
  },
  related: ["Row", "Stack", "Card", "Section"],
  whenToUse:
    "Use para itens do mesmo tipo e do mesmo peso lado a lado: cartões de produto, métricas, planos, categorias.\n\n- Para áreas com proporção fixa (conteúdo em 8 e lateral em 4), use a **Row** com **Col**.\n- Para uma fileira que quebra pelo tamanho de cada item (filtros, selos), use a **Stack** em `horizontal`.\n- Para uma fileira que rola de lado em vez de quebrar, use a **ScrollRow**.\n- Para registros com colunas e ordenação, use a **DataTable**.",
});
