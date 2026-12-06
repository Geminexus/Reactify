import { Button, Spinner } from "@geminexus/reactify/primitives";

export default function ShippingQuote() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-2 text-ui text-muted-foreground">
        <Spinner />
        Calculando o frete
      </div>
      <Button variant="outline" disabled>
        <Spinner />
        Gerando etiquetas
      </Button>
    </div>
  );
}
