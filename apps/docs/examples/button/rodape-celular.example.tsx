import { Button, Stack } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

export default function ConfirmarColeta() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Coleta do pedido 4F2B11</p>
        <p className="m-0 text-meta text-muted-foreground">
          Padaria Estrela · 3 volumes · retirada até 17h
        </p>
      </div>
      {/* No celular, cada botão ocupa a linha toda; `flex-wrap-reverse` sobe a linha da principal.
          A ordem do DOM e do Tab segue a da mesa: a secundária, depois a principal. */}
      <Stack
        direction="horizontal"
        justify="end"
        gap="sm"
        className="flex-wrap-reverse border-t border-border pt-4"
      >
        <Button block={{ mobile: true }}>Reagendar</Button>
        <Button
          block={{ mobile: true }}
          variant="flat"
          color="primary"
          prependIcon={<TruckIcon aria-hidden />}
        >
          Confirmar coleta
        </Button>
      </Stack>
    </div>
  );
}
