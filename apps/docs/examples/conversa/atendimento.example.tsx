import {
  Avatar,
  AvatarFallback,
  Bubble,
  BubbleContent,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@geminexus/reactify/primitives";

export default function SupportThread() {
  return (
    <MessageGroup className="w-full max-w-md">
      <Message>
        <MessageAvatar>
          <Avatar size="sm">
            <AvatarFallback>MC</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>Mercado Central · 10:40</MessageHeader>
          <Bubble variant="muted">
            <BubbleContent>O pedido #1045 já saiu? Preciso dele até sexta.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <MessageHeader>Atendimento · 10:42</MessageHeader>
          <Bubble>
            <BubbleContent>
              Saiu hoje cedo pela rota norte e chega na quinta-feira, dia 17.
            </BubbleContent>
          </Bubble>
          <MessageFooter>Lida</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}
