# Cadastro

O cadastro de produto em seções, validado por schema, que leva de volta à lista com o produto novo.

O cadastro de um produto: identificação, preço e estoque, canais de venda e fotos. Envie vazio para ver as mensagens; preenchido, o produto entra no topo da lista.

### Novo produto

```tsx title="tela.tsx"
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

function NewProductRecipe() {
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
```

```ts title="produto.ts"
import { type FormSection } from "@geminexus/reactify";
import { z } from "zod";

// O schema é o contrato do cadastro: valida e tipa o envio.
export const productSchema = z.object({
  name: z.string({ error: "Informe o nome do produto." }).min(3, "Informe o nome do produto."),
  sku: z
    .string({ error: "Informe o SKU." })
    .regex(/^[A-Z0-9-]{3,12}$/, "Use de 3 a 12 letras maiúsculas, números ou hífen."),
  category: z.string({ error: "Escolha a categoria." }),
  price: z.number({ error: "Informe o preço." }).min(0.01, "Informe o preço."),
  cost: z.number().min(0).optional(),
  stock: z.number({ error: "Informe o estoque." }).int().min(0, "O estoque não fica negativo."),
  minStock: z.number().int().min(0).optional(),
  channels: z.array(z.string()).min(1, "Escolha ao menos um canal de venda."),
  active: z.boolean(),
  description: z.string().max(280, "Use até 280 caracteres.").optional(),
  photos: z.array(z.instanceof(File)).max(4, "Use até 4 fotos.").optional(),
});

export type NewProduct = z.infer<typeof productSchema>;

export const categories = [
  { value: "cafes", label: "Mercearia · Cafés" },
  { value: "acucares", label: "Mercearia · Açúcares" },
  { value: "laticinios", label: "Frios · Laticínios" },
  { value: "utensilios", label: "Casa · Utensílios" },
];

export const productSections: FormSection<NewProduct>[] = [
  {
    title: "Identificação",
    fields: [
      { name: "name", type: "text", label: "Nome", colSpan: { base: 12, md: 8 } },
      {
        name: "sku",
        type: "text",
        label: "SKU",
        hint: "O código da etiqueta.",
        colSpan: { base: 12, md: 4 },
      },
      {
        name: "category",
        type: "select",
        label: "Categoria",
        options: categories,
        colSpan: { base: 12, md: 8 },
      },
      { name: "description", type: "textarea", label: "Descrição", counter: 280, rows: 3 },
    ],
  },
  {
    title: "Preço e estoque",
    fields: [
      { name: "price", type: "currency", label: "Preço de venda", colSpan: { base: 6, md: 3 } },
      { name: "cost", type: "currency", label: "Custo", colSpan: { base: 6, md: 3 } },
      {
        name: "stock",
        type: "number",
        label: "Estoque",
        suffix: "un.",
        min: 0,
        colSpan: { base: 6, md: 3 },
      },
      {
        name: "minStock",
        type: "number",
        label: "Estoque mínimo",
        suffix: "un.",
        min: 0,
        colSpan: { base: 6, md: 3 },
      },
    ],
  },
  {
    title: "Venda",
    fields: [
      {
        name: "channels",
        type: "checkbox",
        label: "Canais de venda",
        inline: true,
        options: [
          { value: "site", label: "Site" },
          { value: "app", label: "Aplicativo" },
          { value: "store", label: "Loja física" },
        ],
      },
      {
        name: "active",
        type: "switch",
        label: "Disponível para venda",
        hint: "Desligado, o produto fica cadastrado, mas fora da vitrine.",
      },
      {
        name: "photos",
        type: "file",
        label: "Fotos",
        hint: "JPG ou PNG, até 4 fotos de 5 MB.",
        accept: "image/*",
        multiple: true,
        maxFiles: 4,
        maxSize: 5 * 1024 * 1024,
      },
    ],
  },
];

export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  active: boolean;
}

export const initialProducts: Product[] = [
  {
    sku: "CAF-1KG",
    name: "Café torrado em grãos 1 kg",
    category: "cafes",
    price: 64.9,
    stock: 148,
    active: true,
  },
  {
    sku: "ACU-5KG",
    name: "Açúcar cristal 5 kg",
    category: "acucares",
    price: 27.5,
    stock: 6,
    active: true,
  },
  {
    sku: "LEI-1L",
    name: "Leite integral 1 L, caixa com 12",
    category: "laticinios",
    price: 71.4,
    stock: 73,
    active: true,
  },
  {
    sku: "XIC-090",
    name: "Xícara de porcelana 90 ml",
    category: "utensilios",
    price: 18.9,
    stock: 0,
    active: false,
  },
];
```

```tsx title="loja.tsx"
// A casca da loja, cópia idêntica nas 5 receitas (cada exemplo só importa da
// própria pasta): mude todas juntas. Um teste do site compara as cópias.
import {
  AppBar,
  AppShell,
  BottomNav,
  Drawer,
  KitProvider,
  List,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  ChartColumnIcon,
  InboxIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBasketIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
// Clientes e Configurações ficam sem `mobile`: no celular, entram no "Mais"
// da barra de baixo, e os três de cima cabem com o rótulo inteiro.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "painel",
        label: "Painel",
        icon: <ChartColumnIcon aria-hidden />,
        href: "/painel",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      {
        id: "configuracoes",
        label: "Configurações",
        icon: <SettingsIcon aria-hidden />,
        href: "/configuracoes",
      },
    ],
  },
];

const brand = (
  <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
    <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
    Loja Aurora
  </span>
);

/**
 * No app, o caminho e o `<Link>` vêm do router (React Router, Next,
 * TanStack); aqui, um estado faz o papel dele.
 */
export function useFakeRouter(initialPath: string) {
  const [path, setPath] = useState(initialPath);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return { path, navigate: setPath, linkRenderer };
}

/** A casca do app: provider, barra do topo, navegação lateral e a de baixo no celular. */
export function StoreShell({
  path,
  linkRenderer,
  children,
}: {
  path: string;
  linkRenderer: LinkRenderer;
  children: ReactNode;
}) {
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        mobileNav={<BottomNav />}
      >
        {children}
      </AppShell>
    </KitProvider>
  );
}

// As outras rotas do app, que esta receita não desenha.
const otherPages: Record<string, { title: string; empty: string; description: string }> = {
  "/painel": {
    title: "Painel",
    empty: "Painel sem vendas no período",
    description: "As vendas aparecem aqui assim que o primeiro pedido é pago.",
  },
  "/pedidos": {
    title: "Pedidos",
    empty: "Nenhum pedido esperando separação",
    description: "Os pedidos do período já foram separados e enviados.",
  },
  "/produtos": {
    title: "Produtos",
    empty: "Nenhum produto cadastrado",
    description: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
  "/clientes": {
    title: "Clientes",
    empty: "Nenhum cliente cadastrado",
    description: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/configuracoes": {
    title: "Configurações",
    empty: "Nada a configurar por aqui",
    description: "As preferências da loja ficam nesta página.",
  },
};

/** A página de uma rota que a receita não desenha: o título e o vazio dela. */
export function OtherPage({ path }: { path: string }) {
  const root = `/${path.split("/")[1] ?? ""}`;
  const page = otherPages[root] ?? otherPages["/painel"];
  return (
    <Page title={page.title}>
      <List
        label={page.title}
        items={[] as string[]}
        render={(name) => ({ id: name, title: name })}
        empty={{
          icon: <InboxIcon aria-hidden />,
          title: page.empty,
          description: page.description,
        }}
      />
    </Page>
  );
}
```

**Onde a tela muda.** Abaixo do breakpoint `md` (768px), a lateral vira menu, a `BottomNav` aparece e os campos se empilham: um por linha, e preço, custo e estoque dois a dois. A partir de `md`, cada campo ocupa o `colSpan` dele na grade de 12 colunas, e os canais de venda ficam em linha. A página é estreita (`width="narrow"`), então o layout é o mesmo numa janela larga (`xl`, a partir de 1280px); para conferir, use **Abrir em nova aba**, na barra do exemplo.

## 1. A casca

A mesma casca das outras receitas (`loja.tsx`), com a página em `width="narrow"`: o formulário não estica na tela larga.

## 2. Os dados

O schema Zod é o contrato: valida, dá as mensagens e tipa o `onSubmit`. As seções dizem a ordem dos campos e o `colSpan` de cada um, por breakpoint.

```ts
{
  title: "Preço e estoque",
  fields: [
    { name: "price", type: "currency", label: "Preço de venda", colSpan: { base: 6, md: 3 } },
    { name: "cost", type: "currency", label: "Custo", colSpan: { base: 6, md: 3 } },
    {
      name: "stock",
      type: "number",
      label: "Estoque",
      suffix: "un.",
      min: 0,
      colSpan: { base: 6, md: 3 },
    },
    {
      name: "minStock",
      type: "number",
      label: "Estoque mínimo",
      suffix: "un.",
      min: 0,
      colSpan: { base: 6, md: 3 },
    },
  ],
},
```

## 3. As ações

O `FormBuilder` desenha o botão de enviar (`submitLabel`) e mostra "enviando" enquanto o `onSubmit` corre. As outras ações vão em `actions`, que recebe `submitting` para travar o Cancelar durante o envio. Depois do envio, `onCreate` põe o produto no topo do catálogo e leva a tela de volta à lista.

```tsx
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
```
