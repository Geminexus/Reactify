import { ListItem, RadioField, SelectField } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

interface Supplier {
  id: number;
  nome: string;
  cidade: string;
  prazo: number;
}

const suppliers: Supplier[] = [
  { id: 11, nome: "Embalagens Serra Azul", cidade: "Contagem", prazo: 2 },
  { id: 12, nome: "Papelaria Central", cidade: "Belo Horizonte", prazo: 1 },
  { id: 13, nome: "Distribuidora Vale Verde", cidade: "Betim", prazo: 4 },
];

// `option.item` é o fornecedor da API: o `renderItem` chega à cidade e ao prazo.
export default function SupplierPicker() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <SelectField
        label="Fornecedor"
        options={suppliers}
        optionLabel="nome"
        optionValue="id"
        defaultValue={12}
        renderItem={(option, { selected }) => (
          <ListItem
            density="compact"
            icon={<TruckIcon aria-hidden />}
            title={option.label}
            description={`${option.item?.cidade} · entrega em ${option.item?.prazo} dia(s)`}
            selected={selected}
          />
        )}
      />
      <RadioField
        label="Frete"
        defaultValue="normal"
        options={[
          { value: "normal", label: "Normal", description: "Até 5 dias úteis" },
          { value: "expressa", label: "Expressa", description: "No dia seguinte" },
          { value: "agendada", label: "Agendada", disabled: "Só para pedidos acima de R$ 500" },
        ]}
      />
    </div>
  );
}
