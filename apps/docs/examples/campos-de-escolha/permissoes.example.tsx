import { useState } from "react";
import { CheckboxField } from "@geminexus/reactify";

const orderPermissions = [
  { value: "view", label: "Ver pedidos" },
  { value: "create", label: "Criar pedidos" },
  { value: "edit", label: "Editar pedidos" },
  { value: "cancel", label: "Cancelar pedidos", description: "Devolve o estoque reservado." },
  { value: "refund", label: "Estornar pagamento", disabled: "Só o financeiro estorna." },
];

// A caixa mestre marca as opções que se escolhem (o estorno, desabilitado,
// fica como está), fica mista com parte marcada e mostra a contagem.
export default function Permissions() {
  // O tipo do valor sai das `options`: `string[]`, sem anotar o `onChange`.
  const [granted, setGranted] = useState(["view", "create"]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CheckboxField
        label="Pedidos"
        options={orderPermissions}
        selectAll="Todas de pedidos"
        value={granted}
        onChange={setGranted}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(granted)}</code>
      </p>
    </div>
  );
}
