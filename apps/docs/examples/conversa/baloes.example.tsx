import { Bubble, BubbleContent, BubbleGroup } from "@geminexus/reactify/primitives";

export default function DeliveryBubbles() {
  return (
    <BubbleGroup className="w-full max-w-md">
      <Bubble variant="muted">
        <BubbleContent>Qual o prazo de entrega para Contagem?</BubbleContent>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>3 dias úteis.</BubbleContent>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>Acima de R$ 300,00 o frete sai grátis.</BubbleContent>
      </Bubble>
      <Bubble variant="outline">
        <BubbleContent>Perfeito, vou fechar o pedido agora.</BubbleContent>
      </Bubble>
      <Bubble variant="destructive" align="end">
        <BubbleContent>O cartão terminado em 4021 foi recusado.</BubbleContent>
      </Bubble>
    </BubbleGroup>
  );
}
