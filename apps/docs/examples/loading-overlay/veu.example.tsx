import { Grid, LoadingOverlay, Text } from "@geminexus/reactify";

const backdrops = ["scrim", "blur", "opaque"] as const;

export default function Veu() {
  return (
    <Grid minItemWidth={12} className="w-full">
      {backdrops.map((backdrop) => (
        <LoadingOverlay
          key={backdrop}
          loading
          delay={0}
          backdrop={backdrop}
          label={backdrop}
          className="rounded-lg border border-border"
        >
          <div className="flex flex-col gap-1 p-4">
            <Text size="ui">Pedido 1042</Text>
            <Text color="muted">3 itens, R$ 248,90</Text>
            <Text color="muted">Entrega prevista para sexta-feira</Text>
            <Text color="muted">Pagamento confirmado</Text>
          </div>
        </LoadingOverlay>
      ))}
    </Grid>
  );
}
