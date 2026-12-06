import { Alert, ButtonToggle, type AlertVariant } from "@geminexus/reactify";
import { useState } from "react";

const variants = [
  { value: "tonal", label: "tonal" },
  { value: "outlined", label: "outlined" },
  { value: "flat", label: "flat" },
];

export default function TonesAndVariants() {
  const [variant, setVariant] = useState(["tonal"]);
  const current = variant[0] as AlertVariant;
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ButtonToggle
        label="Variante"
        items={variants}
        value={variant}
        onValueChange={setVariant}
        mandatory
        className="self-start"
      />
      <Alert tone="info" variant={current} title="Pedido em separação">
        O pedido #4821 sai do estoque amanhã às 9h.
      </Alert>
      <Alert tone="success" variant={current} title="Fatura paga">
        O comprovante foi enviado ao cliente por e-mail.
      </Alert>
      <Alert tone="warning" variant={current} title="Estoque baixo">
        Restam 3 unidades da cadeira ergonômica.
      </Alert>
      <Alert tone="danger" variant={current} title="Não deu para emitir a nota">
        O CNPJ do cliente está inválido. Corrija o cadastro e tente de novo.
      </Alert>
    </div>
  );
}
