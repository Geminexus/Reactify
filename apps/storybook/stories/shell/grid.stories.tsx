import { expect } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Grid } from "@geminexus/reactify/components/shell/grid/grid";
import { Col, Row } from "@geminexus/reactify/components/shell/row/row";
import preview from "../../.storybook/preview";

const products = [
  { sku: "CAN-350", name: "Caneca de cerâmica 350 ml", stock: "214 em estoque", price: "R$ 39,90" },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    stock: "12 em estoque",
    price: "R$ 189,00",
  },
  { sku: "MOC-020", name: "Mochila de lona 20 L", stock: "48 em estoque", price: "R$ 249,00" },
  { sku: "CAD-A5", name: "Caderno pautado A5", stock: "530 em estoque", price: "R$ 28,50" },
  { sku: "GAR-750", name: "Garrafa térmica 750 ml", stock: "Esgotado", price: "R$ 119,00" },
  { sku: "FON-BT", name: "Fone sem fio com estojo", stock: "7 em estoque", price: "R$ 329,00" },
];

function ProductCard({ product }: { product: (typeof products)[number] }) {
  return (
    <Card
      title={product.name}
      subtitle={product.stock}
      classNames={{ actions: "mt-auto" }}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">{product.price}</span>
          <Button variant="flat" color="primary" size="sm">
            Adicionar
          </Button>
        </>
      }
    />
  );
}

const productCards = (count = products.length) =>
  products.slice(0, count).map((product) => <ProductCard key={product.sku} product={product} />);

// Conta as colunas pela posição: quantos `left` diferentes os itens têm.
function countColumns(grid: HTMLElement) {
  const lefts = Array.from(grid.children, (child) =>
    Math.round(child.getBoundingClientRect().left),
  );
  return new Set(lefts).size;
}

const meta = preview.meta({
  title: "Cascas/Grid",
  component: Grid,
  args: {
    minItemWidth: 14,
    gap: "md",
    fit: "fit",
    children: productCards(),
  },
  argTypes: {
    children: { control: false, description: "Os itens da grade." },
    minItemWidth: {
      control: "number",
      description:
        'A menor largura de um item: número em rem ou um comprimento CSS (`"220px"`). A grade põe quantas colunas couberem.',
      table: { defaultValue: { summary: "16" } },
    },
    maxColumns: {
      control: "number",
      description: "O máximo de colunas, por mais larga que a grade fique.",
    },
    gap: {
      control: "inline-radio",
      options: ["none", "xs", "sm", "md", "lg", "xl"],
      description: "Espaço da escala do kit; aceita `{ x, y }`, um por eixo.",
      table: { defaultValue: { summary: "md" } },
    },
    fit: {
      control: "inline-radio",
      options: ["fit", "fill"],
      description:
        "`fit` estica os itens até ocupar a linha; `fill` mantém a largura das colunas com poucos itens.",
      table: { defaultValue: { summary: "fit" } },
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Grade que põe quantas colunas couberem com a largura mínima pedida, sem breakpoint, seguindo a largura do contêiner.",
      },
    },
  },
});

export const Playground = meta.story({});

export const ColunasPelaLargura = meta.story({
  name: "Colunas pela largura",
  parameters: {
    docs: {
      description: {
        story:
          "Numa largura fixa de 640px, itens de ao menos 200px com espaço de 16px cabem em 3 colunas; com `maxColumns={2}`, a mesma grade para em 2.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-8" style={{ width: 640 }}>
      <Grid minItemWidth="200px" data-testid="livre">
        {productCards()}
      </Grid>
      <Grid minItemWidth="200px" maxColumns={2} data-testid="com-teto">
        {productCards(4)}
      </Grid>
    </div>
  ),
  play: async ({ canvas }) => {
    const free = canvas.getByTestId("livre");
    await expect(free.getBoundingClientRect().width).toBe(640);
    await expect(countColumns(free)).toBe(3);
    await expect(countColumns(canvas.getByTestId("com-teto"))).toBe(2);
  },
});

export const FitEFill = meta.story({
  name: "Fit e fill",
  parameters: {
    docs: {
      description: {
        story:
          "Com dois itens numa linha em que cabem mais: `fit` os estica até a borda; `fill` mantém a largura da coluna e deixa o resto vazio.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-8" style={{ width: 960, maxWidth: "100%" }}>
      {(["fit", "fill"] as const).map((fit) => (
        <section key={fit} className="flex min-w-0 flex-col gap-3">
          <code className="font-mono text-meta text-muted-foreground">fit="{fit}"</code>
          <Grid minItemWidth="200px" fit={fit} data-testid={fit}>
            {productCards(2)}
          </Grid>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const widthOfFirst = (id: string) =>
      canvas.getByTestId(id).children[0]!.getBoundingClientRect().width;
    // No `fill`, as colunas vazias seguem ocupando lugar: o item fica mais estreito.
    if (canvas.getByTestId("fit").getBoundingClientRect().width >= 700) {
      await expect(widthOfFirst("fill")).toBeLessThan(widthOfFirst("fit"));
    }
  },
});

export const NoPainelEstreito = meta.story({
  name: "No painel estreito",
  parameters: {
    docs: {
      description: {
        story:
          "A grade segue o espaço que tem, não a tela: a mesma `minItemWidth` dá várias colunas na área principal e uma só na lateral de 18rem.",
      },
    },
  },
  render: () => (
    <div className="flex items-start gap-6">
      <div className="min-w-0 flex-1">
        <Grid minItemWidth={14}>{productCards()}</Grid>
      </div>
      <aside className="w-72 shrink-0 rounded-lg border border-border p-4" data-testid="lateral">
        <p className="mb-3 text-ui font-semibold">Vistos há pouco</p>
        <Grid minItemWidth={14} gap="sm">
          {products.slice(0, 3).map((product) => (
            <Card key={product.sku} variant="tonal" density="compact" title={product.name}>
              <span className="text-ui tabular-nums">{product.price}</span>
            </Card>
          ))}
        </Grid>
      </aside>
    </div>
  ),
  play: async ({ canvas }) => {
    const grid = canvas.getByTestId("lateral").querySelector<HTMLElement>('[data-slot="grid"]')!;
    await expect(countColumns(grid)).toBe(1);
  },
});

export const GridOuRowECol = meta.story({
  name: "Grid ou Row e Col",
  parameters: {
    docs: {
      description: {
        story:
          "Itens iguais, em quantas colunas couberem: `Grid`. Colunas com proporção fixa (o conteúdo em 8 e o resumo em 4): `Row` e `Col`. As duas se combinam.",
      },
    },
  },
  render: () => (
    <Row>
      <Col cols={12} md={8}>
        <Grid minItemWidth={13}>{productCards(4)}</Grid>
      </Col>
      <Col cols={12} md={4}>
        <Card
          title="Resumo do pedido"
          subtitle="4 produtos"
          headerActions={
            <Chip variant="tonal" color="success" density="compact">
              Frete grátis
            </Chip>
          }
          actions={
            <Button variant="flat" color="primary" block>
              Fechar pedido
            </Button>
          }
        >
          <div className="flex items-baseline justify-between text-ui">
            <span className="text-muted-foreground">Total</span>
            <span className="text-title tabular-nums">R$ 506,40</span>
          </div>
        </Card>
      </Col>
    </Row>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Em 390px só cabe uma coluna de 14rem: os cartões empilham, sem estouro lateral.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector<HTMLElement>('[data-slot="grid"]')!;
    await expect(countColumns(grid)).toBe(1);
    await expect(grid.scrollWidth).toBeLessThanOrEqual(grid.clientWidth);
  },
});
