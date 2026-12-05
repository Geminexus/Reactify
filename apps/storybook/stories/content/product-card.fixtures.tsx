import type { ReactNode } from "react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card, type CardProps } from "@geminexus/reactify/components/content/card/card";

/*
 * Produtos de exemplo da vitrine (stories do Card e da casca do app). As
 * ilustrações são da própria vitrine (`apps/storybook/public/products/`),
 * servidas pelo `staticDirs`: sem rede nem banco de imagens. O caminho é
 * relativo, para valer também com a vitrine publicada numa subpasta.
 */
export const productImage = (file: string) => `products/${file}.svg`;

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

/** Endereço de exemplo da página do produto (âncora, para a vitrine não sair da story). */
export const productHref = (product: Product) => `#produto-${product.image}`;

/**
 * Cartão de produto com a imagem de ponta a ponta no topo (`media`). O nome é
 * o título, sem heading (seis cartões numa grade não viram seis regiões); com
 * `href`, ele vira o link do cartão inteiro. O preço divide o rodapé com a
 * ação, que desce até a base do cartão para alinhar na grade; a
 * `secondaryAction` entra no rodapé antes dela.
 */
export function ProductCard({
  product,
  secondaryAction,
  ...props
}: { product: Product; secondaryAction?: ReactNode } & Pick<
  CardProps,
  "variant" | "density" | "href" | "loading" | "headerActions"
>) {
  const soldOut = product.stock === 0;
  return (
    <Card
      {...props}
      media={
        <img
          src={productImage(product.image)}
          alt={product.alt}
          className="aspect-video object-cover"
        />
      }
      title={product.name}
      subtitle={stockLabel(product.stock)}
      classNames={{ actions: "mt-auto" }}
      actions={
        <>
          <span className="mr-auto text-title tabular-nums">{product.price}</span>
          {secondaryAction}
          <Button variant={soldOut ? "outlined" : "flat"} color={soldOut ? "neutral" : "primary"}>
            {soldOut ? "Avise-me" : "Adicionar"}
          </Button>
        </>
      }
    />
  );
}

/**
 * Grade de produtos: uma coluna abaixo de 640px, duas a partir de 640px
 * (`sm`) e três a partir de 1024px (`lg`). Com `linked`, cada cartão leva à
 * página do produto.
 */
export function ProductGrid({
  linked = false,
  ...props
}: Pick<CardProps, "variant" | "density"> & { linked?: boolean }) {
  return (
    <div className="grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product.name}
          product={product}
          href={linked ? productHref(product) : undefined}
          {...props}
        />
      ))}
    </div>
  );
}
