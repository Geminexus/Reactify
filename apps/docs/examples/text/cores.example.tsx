import { Text } from "@geminexus/reactify";

export default function TextColors() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Text>Pedido 1042, Mercado Bom Preço</Text>
      <Text color="muted">12 itens, criado na segunda-feira</Text>
      <Text color="success">Pagamento confirmado</Text>
      <Text color="warning">Estoque baixo em 2 itens</Text>
      <Text color="danger">A fatura venceu há 3 dias</Text>
      <Text color="info">A transportadora atualizou o prazo</Text>
      <Text color="primary">Plano Profissional</Text>
    </div>
  );
}
