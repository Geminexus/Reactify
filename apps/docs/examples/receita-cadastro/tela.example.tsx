import {
  Breadcrumbs,
  Button,
  Chip,
  FormBuilder,
  List,
  Page,
  toast,
  useFormat,
} from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { OtherPage, StoreShell, useFakeRouter } from "./loja";
import {
  categories,
  initialProducts,
  productSchema,
  productSections,
  type Product,
} from "./produto";

const categoryLabel = (value: string) =>
  categories.find((category) => category.value === value)?.label ?? value;

function NewProductPage({
  onCreate,
  onCancel,
}: {
  onCreate: (product: Product) => void;
  onCancel: () => void;
}) {
  return (
    <Page
      breadcrumbs={
        <Breadcrumbs
          items={[{ label: "Produtos", href: "/produtos" }, { label: "Novo produto" }]}
        />
      }
      title="Novo produto"
      description="O produto entra no catálogo assim que for cadastrado."
      width="narrow"
    >
      {/* #region formulario */}
      <FormBuilder
        schema={productSchema}
        headingLevel={2}
        sections={productSections}
        defaultValues={{ stock: 0, channels: ["site", "app"], active: true }}
        actions={({ submitting }) => (
          <Button variant="text" disabled={submitting} onClick={onCancel}>
            Cancelar
          </Button>
        )}
        submitLabel="Cadastrar produto"
        onSubmit={async (product) => {
          // No app, a chamada à API.
          await new Promise((resolve) => setTimeout(resolve, 700));
          onCreate({
            sku: product.sku,
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            active: product.active,
          });
          toast.success(`${product.name} cadastrado`);
        }}
      />
      {/* #endregion */}
    </Page>
  );
}

function ProductsPage({ products }: { products: Product[] }) {
  const { formatNumber, formatCount } = useFormat();
  return (
    <Page
      title="Produtos"
      description="O catálogo da loja e o estoque de cada item."
      primaryAction={{
        id: "novo",
        label: "Novo produto",
        icon: <PlusIcon aria-hidden />,
        href: "/produtos/novo",
      }}
    >
      <List
        label="Produtos"
        divider="line"
        items={products}
        render={(product) => ({
          id: product.sku,
          title: product.name,
          description: `${product.sku} · ${categoryLabel(product.category)} · ${formatCount(product.stock)} un.`,
          status: !product.active ? (
            <Chip variant="tonal" density="compact" color="neutral">
              Fora da vitrine
            </Chip>
          ) : product.stock === 0 ? (
            <Chip variant="tonal" density="compact" color="danger">
              Esgotado
            </Chip>
          ) : undefined,
          details: <span className="tabular-nums">{formatNumber("currency", product.price)}</span>,
        })}
      />
    </Page>
  );
}

export default function NewProductRecipe() {
  const { path, navigate, linkRenderer } = useFakeRouter("/produtos/novo");
  // O catálogo fica acima das telas: o produto cadastrado aparece no topo da lista.
  const [products, setProducts] = useState(initialProducts);
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {path === "/produtos/novo" ? (
        <NewProductPage
          onCancel={() => navigate("/produtos")}
          onCreate={(product) => {
            setProducts((current) => [product, ...current]);
            navigate("/produtos");
          }}
        />
      ) : path === "/produtos" ? (
        <ProductsPage products={products} />
      ) : (
        <OtherPage path={path} />
      )}
    </StoreShell>
  );
}
