import { Heading, Text } from "@geminexus/reactify";

export default function HeadingLevels() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Heading level={1}>Pedidos</Heading>
      <Text color="muted">128 pedidos nesta semana, 3 aguardando pagamento.</Text>
      <Heading level={2}>Aguardando pagamento</Heading>
      <Text>Os pedidos desta lista vencem em até dois dias.</Text>
      <Heading level={3}>Mercado Bom Preço</Heading>
      <Text color="muted">Pedido 1042, 12 itens.</Text>
    </div>
  );
}
