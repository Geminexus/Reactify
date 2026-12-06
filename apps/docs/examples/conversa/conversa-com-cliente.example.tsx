import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageContent,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@geminexus/reactify/primitives";
import { useState } from "react";

import { initialChat, type ChatLine } from "./mensagens";

const replies = [
  "Pode mandar a nota fiscal por e-mail?",
  "Obrigado, recebi a nota.",
  "Vocês entregam no sábado?",
];

export default function CustomerChat() {
  const [chat, setChat] = useState<ChatLine[]>(initialChat);
  const next = replies[chat.length - initialChat.length];
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="relative h-64 w-full rounded-lg border border-border">
          <MessageScrollerViewport aria-label="Conversa com o cliente">
            <MessageScrollerContent className="gap-3 p-3">
              {chat.map((line) => (
                <MessageScrollerItem key={line.id}>
                  <Message align={line.from === "team" ? "end" : "start"}>
                    <MessageContent>
                      <Bubble variant={line.from === "team" ? "default" : "muted"}>
                        <BubbleContent>{line.text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <Button
        variant="outline"
        className="self-start"
        disabled={next === undefined}
        onClick={() =>
          next &&
          setChat((current) => [
            ...current,
            { id: String(current.length + 1), from: "customer", text: next },
          ])
        }
      >
        Simular resposta do cliente
      </Button>
    </div>
  );
}
