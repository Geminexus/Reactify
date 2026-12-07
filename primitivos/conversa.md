# Conversa

As peças cruas de uma conversa: mensagem, balão, área que acompanha a mensagem nova, anexo, perguntas em sequência e trilha de passos. O kit não tem componente de chat: monte a tela com elas.

## Message

Uma mensagem com avatar, cabeçalho, conteúdo e rodapé. `align="end"` leva a mensagem para o outro lado.

```tsx
import { Message, MessageGroup } from "@geminexus/reactify/primitives";
```

```tsx title="atendimento.tsx"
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

function SupportThread() {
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
```

### Message

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `align` | `"start" \| "end"` | `"start"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### MessageGroup

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Bubble

O balão do texto, alinhado ao início ou ao fim, nos tons `default`, `muted`, `outline` e `destructive`, entre outros.

```tsx
import { Bubble, BubbleGroup, BubbleReactions } from "@geminexus/reactify/primitives";
```

```tsx title="baloes.tsx"
import { Bubble, BubbleContent, BubbleGroup } from "@geminexus/reactify/primitives";

function DeliveryBubbles() {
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
```

### Bubble

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "muted" \| "tinted" \| null` | `"default"` |  |
| `align` | `"start" \| "end"` | `"start"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### BubbleGroup

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### BubbleReactions

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `align` | `"start" \| "end"` | `"end"` |  |
| `side` | `"top" \| "bottom"` | `"bottom"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## MessageScroller

A área da conversa: com `autoScroll`, acompanha a mensagem nova, e o botão volta ao fim quando a pessoa rola para cima.

```tsx
import { MessageScrollerProvider, MessageScroller, MessageScrollerButton } from "@geminexus/reactify/primitives";
```

```tsx title="conversa-com-cliente.tsx"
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

function CustomerChat() {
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
```

```ts title="mensagens.ts"
export interface ChatLine {
  id: string;
  from: "customer" | "team";
  text: string;
}

export const initialChat: ChatLine[] = [
  { id: "1", from: "customer", text: "Bom dia! O pedido #1042 já saiu?" },
  { id: "2", from: "team", text: "Bom dia! Saiu hoje às 8h pela rota norte." },
  { id: "3", from: "customer", text: "Qual a previsão de chegada?" },
  { id: "4", from: "team", text: "Quinta-feira, dia 17, entre 9h e 12h." },
  { id: "5", from: "customer", text: "Ótimo. Alguém precisa assinar o recebimento?" },
  { id: "6", from: "team", text: "Sim, qualquer pessoa maior de idade no endereço." },
  { id: "7", from: "customer", text: "Combinado, vou avisar a recepção." },
];
```

### MessageScrollerProvider

#### Props

Sem props próprias.

Repassa também as props do @shadcn/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### MessageScroller

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### MessageScrollerButton

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | `"secondary"` |  |
| `size` | `"sm" \| "lg" \| "default" \| "xs" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg" \| null` | `"icon-sm"` |  |

Repassa também as props do @shadcn/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Attachment

O cartão de um arquivo anexado, com `state` (enviando, erro, pronto) e `orientation`. O `AttachmentGroup` rola na horizontal.

```tsx
import { Attachment, AttachmentMedia, AttachmentAction } from "@geminexus/reactify/primitives";
```

```tsx title="anexos.tsx"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  Spinner,
} from "@geminexus/reactify/primitives";
import { CircleAlertIcon, FileSpreadsheetIcon, FileTextIcon, XIcon } from "lucide-react";

function OrderAttachments() {
  return (
    <AttachmentGroup className="w-full max-w-xl">
      <Attachment>
        <AttachmentMedia>
          <FileTextIcon aria-hidden />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>fatura-0042.pdf</AttachmentTitle>
          <AttachmentDescription>PDF · 182 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Remover fatura-0042.pdf">
            <XIcon aria-hidden />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment state="uploading">
        <AttachmentMedia>
          <Spinner />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>estoque-dezembro.xlsx</AttachmentTitle>
          <AttachmentDescription>Enviando · 64%</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Attachment state="error">
        <AttachmentMedia>
          <CircleAlertIcon aria-hidden />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>romaneio-rota-norte.csv</AttachmentTitle>
          <AttachmentDescription>Arquivo maior que 10 MB</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Attachment orientation="vertical">
        <AttachmentMedia>
          <FileSpreadsheetIcon aria-hidden />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>precos.xlsx</AttachmentTitle>
          <AttachmentDescription>48 KB</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    </AttachmentGroup>
  );
}
```

### Attachment

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default" \| "xs" \| null` | `"default"` |  |
| `orientation` | `"horizontal" \| "vertical" \| null` | `"horizontal"` |  |
| `state` | `"idle" \| "uploading" \| "processing" \| "error" \| "done"` | `"done"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### AttachmentMedia

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"image" \| "icon" \| null` | `"icon"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### AttachmentAction

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | — |  |
| `size` | `"sm" \| "lg" \| "default" \| "xs" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg" \| null` | `"icon-xs"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Questionnaire

Perguntas de múltipla escolha, uma de cada vez, com progresso e botões de voltar, avançar e enviar. Para um formulário com validação, use o FormBuilder.

```tsx
import { Questionnaire, QuestionnaireItem, QuestionnaireNext, QuestionnaireSubmit } from "@geminexus/reactify/primitives";
```

```tsx title="pesquisa-de-entrega.tsx"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@geminexus/reactify/primitives";
import { useState, type FormEvent } from "react";

function DeliverySurvey() {
  const [sent, setSent] = useState(false);
  // No exemplo, enviar só mostra o agradecimento; no app, aqui vai a chamada à API.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }
  if (sent) {
    return <p className="text-ui">Obrigado! Sua resposta ajuda a melhorar as entregas.</p>;
  }
  return (
    <Questionnaire onSubmit={handleSubmit} className="w-full max-w-md">
      <QuestionnaireProgress />
      <QuestionnaireItem name="prazo">
        <QuestionnaireTitle>O pedido chegou no prazo?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="antes">Antes do previsto</QuestionnaireChoice>
          <QuestionnaireChoice value="no-dia">No dia previsto</QuestionnaireChoice>
          <QuestionnaireChoice value="atrasado">Atrasado</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="recebimento">
        <QuestionnaireTitle>Como prefere receber os próximos pedidos?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="endereco">No endereço de entrega</QuestionnaireChoice>
          <QuestionnaireChoice value="retirada">Retirar na loja</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>
  );
}
```

### Questionnaire

#### Props

Sem props próprias.

Repassa também as props do @shadcn/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### QuestionnaireItem

#### Props

Sem props próprias.

Repassa também as props do @shadcn/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### QuestionnaireNext

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | `"default"` |  |
| `size` | `"sm" \| "lg" \| "default" \| "xs" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg" \| null` | `"default"` |  |

Repassa também as props do @shadcn/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### QuestionnaireSubmit

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | `"default"` |  |
| `size` | `"sm" \| "lg" \| "default" \| "xs" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg" \| null` | `"default"` |  |

Repassa também as props do @shadcn/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Trace

A trilha de passos de um processo, com `status` por linha (`running`, `error`, `pending`) e linhas que abrem o detalhe.

```tsx
import { Trace, TraceLine, TraceCollapsible } from "@geminexus/reactify/primitives";
```

```tsx title="rastreio.tsx"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@geminexus/reactify/primitives";
import { CircleAlertIcon, CircleCheckIcon, CircleDashedIcon, LoaderCircleIcon } from "lucide-react";

function OrderTracking() {
  return (
    <Trace className="w-full max-w-md">
      <TraceLine>
        <TraceIcon>
          <CircleCheckIcon aria-hidden />
        </TraceIcon>
        <TraceTitle>Pagamento confirmado</TraceTitle>
        <TraceDescription>10:02</TraceDescription>
      </TraceLine>
      <TraceLine status="error">
        <TraceIcon>
          <CircleAlertIcon aria-hidden />
        </TraceIcon>
        <TraceTitle>Nota fiscal recusada na 1ª tentativa</TraceTitle>
        <TraceDescription>10:05</TraceDescription>
      </TraceLine>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="running">
            <TraceIcon>
              <LoaderCircleIcon aria-hidden />
            </TraceIcon>
            <TraceTitle>Separando os itens</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          2 de 3 itens separados: falta o papel A4 (500 folhas).
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceLine status="pending">
        <TraceIcon>
          <CircleDashedIcon aria-hidden />
        </TraceIcon>
        <TraceTitle>Saída para entrega</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
```

### Trace

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### TraceLine

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `status` | `"running" \| "error" \| "pending"` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### TraceCollapsible

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `open` | `boolean` | — |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.
