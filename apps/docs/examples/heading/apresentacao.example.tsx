import { Heading, Text } from "@geminexus/reactify";

export default function LandingHeadings() {
  return (
    <div className="@container flex w-full flex-col items-center gap-4 py-6">
      <Text size="label" color="primary">
        Para lojas de bairro
      </Text>
      <Heading level={1} size="hero" align="center">
        Pedidos, estoque e entregas num só lugar
      </Heading>
      <Text size="lead" color="muted" align="center" wrap="balance" className="max-w-xl">
        Acompanhe cada pedido do pagamento à porta do cliente, sem planilha.
      </Text>
      <Heading level={2} size="section" align="center" className="mt-8">
        Tudo o que a loja precisa
      </Heading>
    </div>
  );
}
