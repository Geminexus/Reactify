import { Divider } from "@geminexus/reactify";

export default function LineAndSpacing() {
  return (
    <div className="w-full max-w-md text-ui">
      <p>Pedido #4827 pago na terça-feira, pelo cartão de crédito.</p>
      {/* Sem `gap` no contêiner, o `spacing` dá o espaço dos dois lados. */}
      <Divider spacing="md" />
      <p>Separado no Depósito Sul e coletado pela transportadora Rota Sul.</p>
      <Divider line="dashed" spacing="md" />
      <p className="text-muted-foreground">Entrega prevista para sexta-feira.</p>
    </div>
  );
}
