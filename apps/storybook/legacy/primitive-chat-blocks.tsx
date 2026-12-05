import type { FormEvent } from "react";
import { CircleCheckIcon, FileTextIcon, LoaderCircleIcon } from "lucide-react";

import { PrimitiveCell, PrimitiveGallery } from "./primitive-cell";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@geminexus/reactify/primitives/attachment";
import { Bubble, BubbleContent, BubbleGroup } from "@geminexus/reactify/primitives/bubble";
import { Button } from "@geminexus/reactify/primitives/button";
import { Message, MessageContent, MessageHeader } from "@geminexus/reactify/primitives/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@geminexus/reactify/primitives/message-scroller";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireTitle,
} from "@geminexus/reactify/primitives/questionnaire";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@geminexus/reactify/primitives/trace";

const supportChat = [
  { id: "1", align: "end", text: "O pedido 1042 já saiu?" },
  { id: "2", align: "start", text: "Saiu hoje cedo, chega em 3 dias úteis." },
  { id: "3", align: "end", text: "Ótimo, obrigado!" },
  { id: "4", align: "start", text: "Qualquer coisa, é só chamar." },
] as const;

// Na vitrine o questionário não envia nada.
const keepPage = (event: FormEvent<HTMLFormElement>) => event.preventDefault();

/** Conversa e processo: mensagens, balões, anexos, trilha de passos e perguntas. */
export function PrimitiveChat() {
  return (
    <PrimitiveGallery>
      <PrimitiveCell name="message">
        <Message>
          <MessageContent>
            <MessageHeader>Atendimento · 10:42</MessageHeader>
            <p>Seu pedido foi separado e sai hoje.</p>
          </MessageContent>
        </Message>
      </PrimitiveCell>
      <PrimitiveCell name="bubble">
        <BubbleGroup className="w-full">
          <Bubble variant="muted">
            <BubbleContent>Qual o prazo de entrega?</BubbleContent>
          </Bubble>
          <Bubble align="end">
            <BubbleContent>3 dias úteis.</BubbleContent>
          </Bubble>
        </BubbleGroup>
      </PrimitiveCell>
      <PrimitiveCell name="attachment">
        <Attachment>
          <AttachmentMedia>
            <FileTextIcon aria-hidden />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>fatura-0042.pdf</AttachmentTitle>
            <AttachmentDescription>PDF · 182 KB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      </PrimitiveCell>
      <PrimitiveCell name="trace">
        <Trace>
          <TraceLine>
            <TraceIcon>
              <CircleCheckIcon aria-hidden />
            </TraceIcon>
            <TraceTitle>Pagamento confirmado</TraceTitle>
            <TraceDescription>10:02</TraceDescription>
          </TraceLine>
          <TraceCollapsible>
            <TraceCollapsibleTrigger>
              <TraceLine status="running">
                <TraceIcon>
                  <LoaderCircleIcon aria-hidden />
                </TraceIcon>
                <TraceTitle>Separando os itens</TraceTitle>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>2 de 3 itens separados.</TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      </PrimitiveCell>
      <PrimitiveCell name="questionnaire">
        <Questionnaire onSubmit={keepPage} className="w-full">
          <QuestionnaireItem name="delivery">
            <QuestionnaireTitle>Como prefere receber?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="home">Em casa</QuestionnaireChoice>
              <QuestionnaireChoice value="pickup">Retirar na loja</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
          <QuestionnaireActions>
            <Button type="submit">Responder</Button>
          </QuestionnaireActions>
        </Questionnaire>
      </PrimitiveCell>
      <PrimitiveCell name="message-scroller">
        <MessageScrollerProvider autoScroll>
          <MessageScroller className="relative h-48 w-full rounded-md border border-border">
            <MessageScrollerViewport aria-label="Conversa com o cliente">
              <MessageScrollerContent className="gap-3 p-3">
                {supportChat.map((message) => (
                  <MessageScrollerItem key={message.id}>
                    <Bubble
                      align={message.align}
                      variant={message.align === "end" ? "default" : "muted"}
                    >
                      <BubbleContent>{message.text}</BubbleContent>
                    </Bubble>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </PrimitiveCell>
    </PrimitiveGallery>
  );
}
