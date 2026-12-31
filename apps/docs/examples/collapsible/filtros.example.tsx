import { Collapsible, SelectField, SwitchField } from "@geminexus/reactify";

export default function FiltrosAvancados() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <p className="m-0 text-body text-muted-foreground">128 pedidos nesta semana.</p>
      <Collapsible trigger="Filtros avançados">
        <div className="flex flex-col gap-4 pt-3">
          <SelectField
            label="Transportadora"
            placeholder="Todas"
            options={[
              { value: "rapida", label: "Rápida Cargas" },
              { value: "sul", label: "Expresso Sul" },
            ]}
          />
          <SwitchField label="Só entregas atrasadas" />
        </div>
      </Collapsible>
    </div>
  );
}
