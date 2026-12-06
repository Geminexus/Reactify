import { Button, Dialog } from "@geminexus/reactify";
import { useState } from "react";

const warehouses = [
  { id: "norte", name: "Depósito Norte", stock: "9 unidades; o resto chega em 2 dias" },
  { id: "centro", name: "Depósito Centro", stock: "12 unidades em estoque" },
];

export default function ChooseWarehouse() {
  const [chosen, setChosen] = useState<string | undefined>();
  return (
    <div className="flex flex-col items-start gap-3">
      <Dialog
        trigger={
          <Button variant="flat" color="primary">
            Separar pedido 4821
          </Button>
        }
        // Sem o X e sem Esc nem clique fora: o pedido só segue com um depósito.
        closable={false}
        persistent
        title="Escolha o depósito de saída"
        description="O pedido 4821 só segue para a separação com um depósito definido."
        actions={({ close }) =>
          warehouses.map((warehouse, index) => (
            <Button
              key={warehouse.id}
              variant={index === warehouses.length - 1 ? "flat" : "outlined"}
              color={index === warehouses.length - 1 ? "primary" : "neutral"}
              onClick={() => {
                setChosen(warehouse.name);
                close();
              }}
            >
              {warehouse.name}
            </Button>
          ))
        }
      >
        <ul className="flex flex-col gap-1 text-body">
          {warehouses.map((warehouse) => (
            <li key={warehouse.id}>
              <span className="font-semibold">{warehouse.name}</span>: {warehouse.stock}
            </li>
          ))}
        </ul>
      </Dialog>
      <p className="text-meta text-muted-foreground">
        {chosen ? `Sai do ${chosen}.` : "Nenhum depósito escolhido."}
      </p>
    </div>
  );
}
