import { Alert } from "@geminexus/reactify";
import { BellRingIcon, TruckIcon } from "lucide-react";

export default function AlertIcons() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert tone="info" icon={<TruckIcon aria-hidden />} title="Entrega a caminho">
        O pedido #4821 saiu com a transportadora às 8h15.
      </Alert>
      <Alert
        tone="warning"
        variant="outlined"
        icon={<BellRingIcon aria-hidden />}
        title="Lembrete de cobrança"
      >
        A fatura de novembro vence em 2 dias.
      </Alert>
      <Alert tone="info" icon={false}>
        O prazo de entrega conta a partir da confirmação do pagamento.
      </Alert>
    </div>
  );
}
