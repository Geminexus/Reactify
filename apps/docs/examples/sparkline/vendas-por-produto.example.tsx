import { DataTable, Sparkline, type ColumnConfig } from "@geminexus/reactify";

import { productSales, type ProductSales } from "./series";

const columns: ColumnConfig<ProductSales>[] = [
  { id: "name", header: "Produto", priority: 1 },
  {
    id: "weekly",
    header: "Últimas 8 semanas",
    type: "custom",
    priority: 2,
    cell: (row) => (
      <Sparkline
        data={row.weekly}
        height={24}
        className="w-28"
        label={`Vendas semanais de ${row.name}`}
        format="integer"
      />
    ),
  },
  { id: "lastWeek", header: "Na semana", type: "number", priority: 1 },
];

export default function SalesByProduct() {
  return <DataTable items={productSales} columns={columns} getItemId={(row) => row.sku} />;
}
