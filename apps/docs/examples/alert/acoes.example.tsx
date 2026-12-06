import { Alert, Button } from "@geminexus/reactify";

export default function AlertActions() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert
        tone="danger"
        title="Pagamento recusado"
        actions={
          <>
            <Button size="sm" variant="outlined" color="currentColor">
              Trocar cartão
            </Button>
            <Button size="sm" variant="text" color="currentColor">
              Falar com o suporte
            </Button>
          </>
        }
      >
        O banco recusou o cartão final 4242 na fatura #1093.
      </Alert>
      <Alert
        tone="info"
        title="Pedido em separação"
        actions={({ close }) => (
          <Button size="sm" variant="outlined" color="currentColor" onClick={close}>
            Entendi
          </Button>
        )}
      >
        O pedido #4821 sai do estoque amanhã às 9h.
      </Alert>
    </div>
  );
}
