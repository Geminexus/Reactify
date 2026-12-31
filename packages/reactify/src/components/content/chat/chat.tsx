import type { ComponentPropsWithRef, ReactNode } from "react";

import { Button } from "../../actions/button/button";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Bubble, BubbleContent } from "../../../primitives/bubble";
import { Message, MessageContent } from "../../../primitives/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../../../primitives/message-scroller";
import { Skeleton } from "../../../primitives/skeleton";
import { ChatComposer } from "./chat-composer";
import { ChatDots, ChatMarker, ChatMessageView, ChatRowView } from "./chat-message";
import { chatRows, type ChatMessage } from "./chat-model";
import { useChatAnnounce } from "./use-chat-announce";

export type {
  ChatAttachment,
  ChatAuthor,
  ChatMessage,
  ChatMessageStatus,
  ChatRole,
} from "./chat-model";

/**
 * As partes da `Chat` que aceitam classe em `classNames`: `viewport` (a área
 * que rola), `list` (a coluna das mensagens, onde cabe uma largura máxima),
 * `message` (a linha de uma mensagem), `avatar`, `author` (o nome acima do
 * grupo), `bubble` (o balão), `attachments`, `error` (o motivo da falha e o
 * "Tentar de novo"), `meta` (a hora e as ações), `actions`, `marker` (a marca
 * do dia), `thinking` (os pontos de "escrevendo"), `empty`, `suggestions`,
 * `previous` (o "carregar anteriores"), `scrollButton` (o "ir ao fim"),
 * `composer` (o formulário de baixo), `input` (o campo) e `send` (o botão de
 * enviar ou de parar). A raiz é o `className`.
 */
export const chatParts = [
  "viewport",
  "list",
  "message",
  "avatar",
  "author",
  "bubble",
  "attachments",
  "error",
  "meta",
  "actions",
  "marker",
  "thinking",
  "empty",
  "suggestions",
  "previous",
  "scrollButton",
  "composer",
  "input",
  "send",
] as const;

export type ChatPart = (typeof chatParts)[number];

/** Os `data-*` de estado da `Chat`, para estilo por CSS. */
export const chatStates = [
  { part: "root", attr: "data-busy", when: "Há resposta em curso (`busy`)." },
  { part: "root", attr: "data-loading", when: "O histórico está carregando (`loading`)." },
  { part: "root", attr: "data-empty", when: "A conversa não tem mensagens." },
  {
    part: "root",
    attr: "data-variant",
    values: ["tonal", "plain"],
    when: "O desenho das mensagens do outro lado (`variant`).",
  },
  {
    part: "message",
    attr: "data-role",
    values: ["user", "assistant", "system"],
    when: "Quem fala na mensagem (`role`).",
  },
  {
    part: "message",
    attr: "data-status",
    values: ["sending", "streaming", "error"],
    when: "A mensagem ainda está indo, chegando ou falhou (`status`).",
  },
  { part: "composer", attr: "data-busy", when: "Há resposta em curso (`busy`)." },
  { part: "composer", attr: "data-disabled", when: "A conversa não aceita mensagem (`disabled`)." },
] as const satisfies readonly StateAttribute<ChatPart>[];

/** O que cada slot da `Chat` recebe (`slots`). */
export interface ChatSlotMap {
  /** A mensagem inteira (foto, balão, anexos, hora e ações), com o padrão em `renderDefault`. */
  message: { message: ChatMessage; first: boolean; last: boolean };
  /** O vazio da conversa; `send` envia um texto como se a pessoa o tivesse escrito. */
  empty: { send: (text: string) => void };
  /** A composição inteira, com o padrão em `renderDefault`. */
  composer: { busy: boolean };
}

/**
 * As props da `Chat`. As nativas de `div` (`id`, `data-*`, `aria-*`, eventos,
 * `ref`) chegam à raiz.
 */
export interface ChatProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "className" | "defaultValue">,
    KitCommonProps {
  /** As mensagens, da mais antiga à mais nova. O app é dono da lista. */
  messages: readonly ChatMessage[];
  /**
   * O nome da conversa para o leitor de tela ("Conversa com o suporte").
   * Padrão: o texto do idioma ("Conversa").
   */
  label?: string;
  /**
   * Chamado ao enviar, com o texto (sem espaços nas pontas) e os arquivos
   * escolhidos. O app põe a mensagem na lista. Sem ele, a conversa é só
   * leitura: a composição não aparece.
   */
  onSend?: (text: string, files: File[]) => void;
  /**
   * Há resposta em curso: aparecem os pontos de "escrevendo" (até a resposta
   * começar a chegar) e Enter não envia outra mensagem por cima.
   */
  busy?: boolean;
  /** Com `busy`, o botão de enviar vira "Parar" e chama esta função. */
  onStop?: () => void;
  /** Chamado pelo "Tentar de novo" de uma mensagem com `status: "error"`. */
  onRetry?: (message: ChatMessage) => void;
  /** O histórico ainda carregando: sem mensagens, a lista mostra o esqueleto. */
  loading?: boolean;
  /** O que a conversa sem mensagens mostra (título, explicação). Padrão: o texto do idioma. */
  empty?: ReactNode;
  /** Perguntas prontas no vazio: clicar envia o texto (`onSend`). */
  suggestions?: readonly string[];
  /** Há mensagens mais antigas: aparece o botão de carregar no topo da lista. */
  hasPrevious?: boolean;
  /** Chamado pelo botão de carregar as anteriores; a rolagem fica onde estava. */
  onLoadPrevious?: () => void;
  /** As anteriores estão chegando: o botão fica em andamento. */
  loadingPrevious?: boolean;
  /**
   * O desenho das mensagens do outro lado. `tonal` (padrão): balão de fundo
   * suave, para a conversa entre duas pessoas. `plain`: texto corrido na
   * largura da coluna, para a resposta longa de um assistente.
   */
  variant?: "tonal" | "plain";
  /** Passa o texto do outro lado pelo `Markdown` do kit. Padrão: `true`. */
  markdown?: boolean;
  /** Ações de cada mensagem (copiar, refazer, avaliar), antes das `actions` dela. */
  messageActions?: (message: ChatMessage) => readonly ActionConfig[];
  /** O texto do campo (controlado). */
  value?: string;
  /** O texto inicial do campo (não controlado). */
  defaultValue?: string;
  /** Chamado a cada mudança do texto do campo. */
  onValueChange?: (value: string) => void;
  /** O texto de exemplo do campo. Padrão: o do idioma. */
  placeholder?: string;
  /**
   * A conversa não aceita mensagem agora. Em texto, é o motivo, mostrado
   * junto do campo ("Conversa encerrada").
   */
  disabled?: boolean | string;
  /** Limite de caracteres: o contador aparece e, acima dele, o envio fica bloqueado. */
  maxLength?: number;
  /** Liga o botão de anexar; os arquivos escolhidos chegam ao `onSend`. */
  attachments?: boolean;
  /** Os tipos de arquivo aceitos pelo botão de anexar (o `accept` do `<input type="file">`). */
  accept?: string;
  /** Põe o foco no campo ao montar. */
  autoFocus?: boolean;
  /** Conteúdo abaixo do campo (uma nota, um seletor do app). */
  footer?: ReactNode;
  /** Classes extras na raiz (a altura: `h-96`, `h-full`). */
  className?: string;
  /** Classes por parte (`chatParts`). */
  classNames?: ClassNames<ChatPart>;
  /** Conteúdo das partes, com o padrão em `renderDefault`: `message`, `empty` e `composer`. */
  slots?: Slots<ChatSlotMap>;
}

const SKELETON_ROWS = [
  { end: false, width: "w-56" },
  { end: true, width: "w-40" },
  { end: false, width: "w-64" },
];

// O histórico chegando: balões apagados dos dois lados, fora da leitura.
function ChatSkeleton() {
  const { messages } = useKit();
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">{messages.loading}</span>
      {SKELETON_ROWS.map((row) => (
        <Skeleton
          key={row.width}
          aria-hidden
          className={cn("h-10 max-w-[80%] rounded-xl", row.width, row.end && "self-end")}
        />
      ))}
    </div>
  );
}

// A conversa sem mensagens: o texto do app (ou o do idioma) e as perguntas prontas.
function ChatEmpty({
  empty,
  suggestions,
  onPick,
  classNames,
}: {
  empty: ReactNode;
  suggestions: readonly string[];
  onPick: ((text: string) => void) | undefined;
  classNames: ClassNames<ChatPart> | undefined;
}) {
  const { messages } = useKit();
  return (
    <div
      data-slot="chat-empty"
      className={cn(
        "m-auto flex max-w-md flex-col items-center gap-4 py-6 text-center text-body text-muted-foreground",
        classNames?.empty,
      )}
    >
      <div className="min-w-0 text-pretty break-words">
        {hasContent(empty) ? empty : messages.chatEmpty}
      </div>
      {onPick && suggestions.length > 0 && (
        <div
          data-slot="chat-suggestions"
          role="group"
          aria-label={messages.chatSuggestions}
          className={cn("flex flex-wrap justify-center gap-2", classNames?.suggestions)}
        >
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              variant="outlined"
              color="neutral"
              size="sm"
              className="h-auto min-h-9 py-1.5 text-start whitespace-normal"
              onClick={() => onPick(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

// O botão do topo da lista que pede as mensagens anteriores.
function ChatPrevious({
  loading,
  onLoad,
  className,
}: {
  loading: boolean;
  onLoad: (() => void) | undefined;
  className: string | undefined;
}) {
  const { messages } = useKit();
  return (
    <MessageScrollerItem data-slot="chat-previous" className="flex justify-center">
      <Button
        variant="text"
        color="neutral"
        size="sm"
        loading={loading}
        onClick={onLoad}
        className={className}
      >
        {messages.chatLoadPrevious}
      </Button>
    </MessageScrollerItem>
  );
}

// Os pontos de "escrevendo", no lugar onde a resposta vai chegar.
function ChatThinking({ plain, className }: { plain: boolean; className: string | undefined }) {
  return (
    <MessageScrollerItem data-slot="chat-thinking" className={className}>
      <Message align="start">
        <MessageContent>
          <Bubble variant={plain ? "ghost" : "secondary"}>
            <BubbleContent className="text-muted-foreground">
              <ChatDots />
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </MessageScrollerItem>
  );
}

/**
 * A conversa: a lista de mensagens que acompanha a mais nova (com o botão de
 * voltar ao fim quando a pessoa rolou para cima) e o campo de escrever preso
 * embaixo. Serve ao atendimento entre duas pessoas e ao assistente dentro do
 * app, com a resposta chegando aos poucos (`status: "streaming"`).
 *
 * O app é dono das mensagens: a peça desenha a lista dada e avisa o envio
 * (`onSend`); buscar, guardar e transmitir são do app. Ela ocupa a altura do
 * contêiner: dê a altura na raiz (`className="h-96"`) ou ponha-a com
 * `min-h-0 flex-1` numa coluna flex que já tem altura (um painel, o corpo de
 * um `Dialog`).
 *
 * `variant`, `markdown`, `attachments`, `className`, `classNames` e `slots`
 * aceitam padrão pelo `KitDefaults` (chave `Chat`).
 *
 * @example
 * <Chat messages={messages} onSend={(text) => send(text)} className="h-96" />
 */
export function Chat(allProps: ChatProps) {
  const {
    messages,
    label,
    onSend,
    busy = false,
    onStop,
    onRetry,
    loading = false,
    empty,
    suggestions = NO_SUGGESTIONS,
    hasPrevious = false,
    onLoadPrevious,
    loadingPrevious = false,
    variant = "tonal",
    markdown = true,
    messageActions,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    disabled = false,
    maxLength,
    attachments = false,
    accept,
    autoFocus = false,
    footer,
    className,
    classNames,
    slots,
    ...rest
  } = useKitDefaults("Chat", allProps);
  const { messages: texts } = useKit();
  const name = label ?? texts.chat;
  const rows = chatRows(messages);
  const lastMessage = messages.at(-1);
  // Os pontos aparecem enquanto a resposta não começou a chegar.
  const thinking = busy && lastMessage?.status !== "streaming";
  useChatAnnounce(messages, thinking, markdown);
  if (process.env.NODE_ENV !== "production" && hasPrevious && !onLoadPrevious) {
    warnOnce(
      "Chat: `hasPrevious` sem `onLoadPrevious` mostra um botão que não faz nada. Passe a função que busca as mensagens anteriores.",
    );
  }
  const isEmpty = messages.length === 0;
  const send = onSend && disabled === false ? (text: string) => onSend(text, []) : undefined;

  return (
    <div
      {...rest}
      data-slot="chat"
      data-variant={variant}
      data-busy={busy || undefined}
      data-loading={loading || undefined}
      data-empty={(isEmpty && !loading) || undefined}
      className={cn(
        "flex min-h-0 w-full min-w-0 flex-col gap-3 text-ui text-foreground",
        className,
      )}
    >
      <MessageScrollerProvider autoScroll defaultScrollPosition="end">
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport
            aria-label={name}
            preserveScrollOnPrepend
            className={cn("focus-visible:focus-outline-inset", classNames?.viewport)}
          >
            <MessageScrollerContent
              // É o registro da conversa, mas quem fala com o leitor de tela é o
              // anúncio do kit: a região viva daqui leria cada pedaço do stream.
              aria-live="off"
              aria-busy={loading || undefined}
              className={cn("gap-3 px-1 py-2", classNames?.list)}
            >
              {hasPrevious && (
                <ChatPrevious
                  loading={loadingPrevious}
                  onLoad={onLoadPrevious}
                  className={classNames?.previous}
                />
              )}
              {loading && isEmpty && <ChatSkeleton />}
              {!loading &&
                isEmpty &&
                renderSlot(slots?.empty, { send: send ?? noop }, () => (
                  <ChatEmpty
                    empty={empty}
                    suggestions={suggestions}
                    onPick={send}
                    classNames={classNames}
                  />
                ))}
              {rows.map((row) => {
                const { message } = row;
                const view = {
                  row,
                  variant,
                  markdown,
                  onRetry,
                  classNames,
                  actions: [...(messageActions?.(message) ?? []), ...(message.actions ?? [])],
                };
                return (
                  <ChatRowView
                    key={message.id}
                    {...view}
                    content={
                      message.role === "system" ? (
                        <ChatMarker className={classNames?.message}>{message.content}</ChatMarker>
                      ) : (
                        renderSlot(
                          slots?.message,
                          { message, first: row.first, last: row.last },
                          () => <ChatMessageView {...view} />,
                        )
                      )
                    }
                  />
                );
              })}
              {thinking && (
                <ChatThinking plain={variant === "plain"} className={classNames?.thinking} />
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton className={classNames?.scrollButton} />
        </MessageScroller>
      </MessageScrollerProvider>
      {onSend &&
        renderSlot(slots?.composer, { busy }, () => (
          <ChatComposer
            label={placeholder ?? texts.chatPlaceholder}
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange}
            onSend={onSend}
            onStop={onStop}
            busy={busy}
            disabled={disabled}
            placeholder={placeholder}
            maxLength={maxLength}
            attachments={attachments}
            accept={accept}
            autoFocus={autoFocus}
            footer={footer}
            classNames={classNames}
          />
        ))}
    </div>
  );
}

const NO_SUGGESTIONS: readonly string[] = [];
const noop = () => {};
