import {
  Col,
  List,
  Pagination,
  Row,
  SelectField,
  TextField,
  useCollection,
  useFormat,
} from "@geminexus/reactify";

import { catalog, type Product } from "./produtos";

// #region options
// Fora do render: o mesmo objeto a cada render.
const catalogOptions = {
  // "Mais vendidos" não é um campo: é uma ordem própria do catálogo.
  sortBy: { bestSellers: (a: Product, b: Product) => b.sold - a.sold },
  search: { keys: ["name", "category"] },
  defaultState: { pageSize: 6, sort: { id: "bestSellers", desc: false } },
} as const;
// #endregion

const sorts = [
  { value: "bestSellers", label: "Mais vendidos" },
  { value: "price", label: "Menor preço" },
  { value: "name", label: "Nome (A–Z)" },
];

export default function ProductCatalog() {
  const { formatNumber, formatCount } = useFormat();
  // #region collection
  const products = useCollection(catalog, catalogOptions);
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4">
      <Row gap="sm">
        <Col cols={12} sm={8}>
          <TextField
            label="Buscar produto"
            placeholder="Nome ou categoria"
            value={products.state.search ?? ""}
            onChange={(text) => products.setSearch(text ?? "")}
          />
        </Col>
        <Col cols={12} sm={4}>
          <SelectField
            label="Ordenar por"
            options={sorts}
            value={products.state.sort?.id ?? "bestSellers"}
            onChange={(id) => products.setSort({ id: id ?? "bestSellers", desc: false })}
          />
        </Col>
      </Row>
      <List
        layout="grid"
        label="Produtos"
        items={products.items}
        empty={{ title: "Nenhum produto encontrado", description: "Tente outro nome." }}
        render={(product) => ({
          id: product.id,
          title: product.name,
          description: product.category,
          details: (
            <>
              <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
              <span className="tabular-nums">{formatCount(product.sold)} vendidos</span>
            </>
          ),
        })}
      />
      {products.pageCount > 1 && (
        <Pagination
          page={products.page}
          pageCount={products.pageCount}
          onPageChange={products.setPage}
        />
      )}
    </div>
  );
}
