import { Text } from "@geminexus/reactify";

export default function TextRoles() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Text size="label" color="muted">
        Entrega
      </Text>
      <Text size="lead">O pedido 1042 saiu do centro de distribuição hoje cedo.</Text>
      <Text>
        A transportadora prevê a entrega para amanhã, até as 18h. Se ninguém estiver no endereço,
        haverá mais duas tentativas nos dias úteis seguintes.
      </Text>
      <Text size="ui">Acompanhar a entrega</Text>
      <Text size="meta" color="muted">
        Atualizado há 12 minutos
      </Text>
      <Text size="caption" color="muted">
        Código de rastreio BR-4F2A9C
      </Text>
    </div>
  );
}
