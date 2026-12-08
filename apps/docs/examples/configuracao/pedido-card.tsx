import { Button, Card, Chip, TextField } from "@geminexus/reactify";

/** O cartão que as telas da página usam para mostrar o efeito de cada escolha. */
export function PedidoCard({ cliente = "Padaria Trigo Fino" }: { cliente?: string }) {
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={`${cliente} · 12 itens`}
      actions={
        <Chip variant="tonal" color="progress">
          Em separação
        </Chip>
      }
    >
      <div className="flex flex-col gap-3">
        <TextField label="Observação da entrega" defaultValue="Portaria até as 18h" />
        <div className="flex flex-wrap items-center gap-2">
          <Button>Confirmar coleta</Button>
          <Button variant="outlined">Reagendar</Button>
        </div>
      </div>
    </Card>
  );
}
