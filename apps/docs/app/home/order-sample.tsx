import { Button } from "@geminexus/reactify/components/actions/button/button";
import { AutocompleteField } from "@geminexus/reactify/components/form/fields/autocomplete-field";
import { CurrencyField } from "@geminexus/reactify/components/form/fields/currency-field";
import { DateField } from "@geminexus/reactify/components/form/fields/date-field";
import { SaveIcon } from "lucide-react";

// A tela do "Schema-driven ou convencional" da página inicial: o mesmo pedido
// escrito dos dois jeitos e montado de verdade com o kit. Dados de exemplo
// do site (a tradução troca este arquivo).

/** O pedido por configuração: os campos do `FormBuilder`. */
// Linhas curtas: os três painéis cabem lado a lado a partir de `lg`.
export const byConfigCode = `const fields = [
  { name: "cliente", label: "Cliente",
    type: "autocomplete",
    options: clientes },
  { name: "entrega", label: "Entrega",
    type: "date" },
  { name: "total", label: "Total",
    type: "currency" },
];

<FormBuilder
  schema={pedido}
  fields={fields}
  submitLabel="Salvar pedido"
  onSubmit={salvar}
/>`;

/** O mesmo pedido peça por peça: os campos convencionais. */
export const byPieceCode = `<AutocompleteField
  label="Cliente"
  options={clientes}
  value={cliente}
  onChange={setCliente}
/>
<DateField label="Entrega"
  value={entrega}
  onChange={setEntrega} />
<CurrencyField label="Total"
  value={total}
  onChange={setTotal} />
<Button variant="flat" color="primary"
  onClick={salvar}>
  Salvar pedido
</Button>`;

const clientes = [
  { value: "bom-preco", label: "Mercado Bom Preço" },
  { value: "estrela", label: "Padaria Estrela" },
  { value: "vida-nova", label: "Farmácia Vida Nova" },
  { value: "central", label: "Mercado Central" },
];

// Data fixa: o HTML pré-renderizado e o navegador mostram o mesmo dia.
const entrega = new Date(2026, 11, 12);

/** A tela montada: os campos convencionais, iguais aos do `FormBuilder`. */
export function OrderSample() {
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Pedido"
    >
      <AutocompleteField label="Cliente" options={clientes} defaultValue="bom-preco" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DateField label="Entrega" defaultValue={entrega} />
        <CurrencyField label="Total" defaultValue={1284.9} />
      </div>
      <Button
        type="submit"
        variant="flat"
        color="primary"
        prependIcon={<SaveIcon aria-hidden />}
        className="self-start"
      >
        Salvar pedido
      </Button>
    </form>
  );
}
