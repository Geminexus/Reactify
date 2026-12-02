import { Button } from "../../actions/button/button";
import { Card, type CardProps } from "./card";

/*
 * Produtos de exemplo da vitrine (stories do Card e da casca do app). As
 * ilustrações são da própria vitrine (`.storybook/public/products/`),
 * servidas pelo `staticDirs`: sem rede nem banco de imagens. O caminho é
 * relativo, para valer também com a vitrine publicada numa subpasta.
 */
export const productImage = (file: string) => `products/${file}.svg`;

/**
 * Mídia de ponta a ponta no topo do cartão: a margem negativa igual ao
 * padding da densidade leva a imagem até a borda, e o topo repete o raio do
 * quadro.
 */
export const edgeMediaClass =
  "-mx-[var(--density-block-padding)] -mt-[var(--density-block-padding)] aspect-video w-[calc(100%+2*var(--density-block-padding))] max-w-none rounded-t-xl object-cover";

export const products = [
  {
    name: "Caneca de cerâmica 350 ml",
    alt: "Caneca de cerâmica terracota",
    image: "caneca",
    price: "R$ 39,90",
    stock: 214,
  },
  {
    name: "Luminária de mesa articulada",
    alt: "Luminária de mesa com cúpula amarela",
    image: "luminaria",
    price: "R$ 189,00",
    stock: 12,
  },
  {
    name: "Mochila de lona 20 L",
    alt: "Mochila de lona azul com bolso frontal",
    image: "mochila",
    price: "R$ 229,00",
    stock: 0,
  },
  {
    name: "Caderno pautado A5 com elástico",
    alt: "Caderno de capa verde e lápis",
    image: "caderno",
    price: "R$ 34,50",
    stock: 87,
  },
  {
    name: "Vaso de cerâmica com planta",
    alt: "Vaso de cerâmica com planta de folhas verdes",
    image: "vaso",
    price: "R$ 119,00",
    stock: 35,
  },
  {
    name: "Garrafa térmica de inox 750 ml",
    alt: "Garrafa térmica verde de tampa preta",
    image: "garrafa",
    price: "R$ 69,90",
    stock: 3,
  },
];

export type Product = (typeof products)[number];

const stockLabel = (stock: number) =>
  stock === 0 ? "Sem estoque" : `${stock.toLocaleString("pt-BR")} em estoque`;

/**
 * Cartão de produto com a imagem de ponta a ponta no topo. O nome é um
 * heading de nível 2 (abaixo do `h1` da página).
 */
export function ProductCard({
  product,
  ...props
}: { product: Product } & Pick<CardProps, "variant" | "density">) {
  const soldOut = product.stock === 0;
  const Heading = "h2";
  return (
    <Card
      {...props}
      actions={
        <Button variant={soldOut ? "outlined" : "flat"} color={soldOut ? "neutral" : "primary"}>
          {soldOut ? "Avise-me" : "Adicionar"}
        </Button>
      }
    >
      <img src={productImage(product.image)} alt={product.alt} className={edgeMediaClass} />
      <div className="flex flex-1 flex-col gap-1">
        <Heading className="text-title text-balance">{product.name}</Heading>
        <p className="text-meta text-muted-foreground">{stockLabel(product.stock)}</p>
        <span className="mt-auto pt-2 text-title">{product.price}</span>
      </div>
    </Card>
  );
}

/**
 * Grade de produtos: uma coluna abaixo de 640px, duas a partir de 640px
 * (`sm`) e três a partir de 1024px (`lg`).
 */
export function ProductGrid(props: Pick<CardProps, "variant" | "density">) {
  return (
    <div className="grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.name} product={product} {...props} />
      ))}
    </div>
  );
}
