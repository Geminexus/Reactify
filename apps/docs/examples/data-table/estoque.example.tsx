import { DataTable, type ColumnConfig } from "@geminexus/reactify";
import { CircleCheckIcon, HourglassIcon, OctagonXIcon, TruckIcon } from "lucide-react";

import { stock, type StockItem } from "./estoque";

const columns: ColumnConfig<StockItem>[] = [
  {
    id: "sku",
    header: "SKU",
    priority: 2,
    cell: (item) => <span className="font-mono text-meta whitespace-nowrap">{item.sku}</span>,
  },
  { id: "product", header: "Produto", priority: 1 },
  { id: "category", header: "Categoria" },
  { id: "onHand", header: "Em estoque", type: "number", priority: 2 },
  { id: "minimum", header: "Mínimo", type: "number" },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      out: { label: "Esgotado", color: "danger", icon: <OctagonXIcon /> },
      low: { label: "Abaixo do mínimo", color: "warning", icon: <HourglassIcon /> },
      incoming: { label: "A caminho", color: "progress", icon: <TruckIcon /> },
      ok: { label: "Normal", color: "success", icon: <CircleCheckIcon /> },
    },
  },
];

export default function StockByWarehouse() {
  return (
    <DataTable
      className="w-full"
      items={stock}
      columns={columns}
      density="compact"
      // #region expandir
      renderExpanded={(item) => (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-meta">
          {item.warehouses.map((warehouse) => (
            <div key={warehouse.name} className="contents">
              <dt className="text-muted-foreground">{warehouse.name}</dt>
              <dd className="tabular-nums">{warehouse.quantity} un.</dd>
            </div>
          ))}
        </dl>
      )}
      // #endregion
    />
  );
}
