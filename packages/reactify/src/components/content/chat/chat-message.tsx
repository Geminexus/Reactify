import type { ReactNode } from "react";

import { Button } from "../../actions/button/button";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { useActionRun } from "../../actions/action-menu/action-pending";
import { Avatar } from "../avatar/avatar";
import { Markdown } from "../markdown/markdown";
import type { ClassNames } from "../../../lib/customization";
import { textOf } from "../../../lib/item-text";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "../../../primitives/attachment";
import { Bubble, BubbleContent } from "../../../primitives/bubble";
import { Marker, MarkerContent } from "../../../primitives/marker";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "../../../primitives/message";
import { MessageScrollerItem } from "../../../primitives/message-scroller";
import type { ChatPart } from "./chat";
import { chatMessageDate, type ChatAttachment, type ChatMessage, type ChatRow } from "./chat-model";

// As mensagens da lista: a marca do dia, o recado do sistema e a mensagem de
// cada lado, sobre os primitivos de conversa. Interno da peça.

type Parts = ClassNames<ChatPart> | undefined;

/** Os três pontos de "escrevendo": só desenho; o texto vai ao leitor de tela pelo anúncio. */
export function ChatDots({ className }: { className?: string | undefined }) {
  return (
    <span aria-hidden className={cn("inline-flex items-center gap-1 py-1.5", className)}>
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          style={{ animationDelay: `${dot * 160}ms` }}
          className="size-1.5 animate-pulse rounded-full bg-current opacity-70 motion-reduce:animate-none"
        />
      ))}
    </span>
  );
}

/** A marca centrada da lista: o dia ou um recado do sistema. */
export function ChatMarker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Marker variant="separator" className={cn("text-meta", className)}>
      <MarkerContent>{children}</MarkerContent>
    </Marker>
  );
}

// Uma ação da mensagem: só o ícone quando há um (o rótulo vira o nome), pelo
// mesmo `runAction` das outras ações do kit (confirmação, andamento, link).
function ChatAction({ action }: { action: ActionConfig }) {
  const { loading, run } = useActionRun(action);
  const name = textOf(action.label, action.textValue, undefined);
  const iconOnly = action.icon !== undefined && name !== undefined;
  const shared = {
    variant: "text",
    color: action.destructive ? "destructive" : "neutral",
    disabled: action.disabled,
    loading,
    onClick: () => void run(),
  } as const;
  if (iconOnly) {
    return action.href === undefined ? (
      <Button {...shared} size="icon" aria-label={name}>
        {action.icon}
      </Button>
    ) : (
      <Button {...shared} size="icon" aria-label={name} href={action.href}>
        {action.icon}
      </Button>
    );
  }
  return action.href === undefined ? (
    <Button {...shared} size="sm" prependIcon={action.icon}>
      {action.label}
    </Button>
  ) : (
    <Button {...shared} size="sm" prependIcon={action.icon} href={action.href}>
      {action.label}
    </Button>
  );
}

function ChatFiles({
  files,
  end,
  className,
}: {
  files: readonly ChatAttachment[];
  /** Do lado do fim, como a mensagem da pessoa. */
  end: boolean;
  className?: string | undefined;
}) {
  const { icons, linkRenderer: renderLink } = useKit();
  const { formatBytes } = useFormat();
  return (
    // Os cartões quebram em linhas em vez de rolar de lado: nenhum fica cortado.
    <AttachmentGroup
      className={cn("max-w-full flex-wrap overflow-visible", end && "justify-end", className)}
    >
      {files.map((file) => (
        <Attachment key={file.id ?? file.name} size="sm">
          <AttachmentMedia>
            {file.src === undefined ? icons.file : <img src={file.src} alt="" />}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>
              {file.href === undefined
                ? file.name
                : renderLink(file.href, file.name, {
                    className:
                      "rounded-xs underline underline-offset-4 focus-visible:focus-outline",
                  })}
            </AttachmentTitle>
            {file.size !== undefined && (
              <AttachmentDescription>{formatBytes(file.size)}</AttachmentDescription>
            )}
          </AttachmentContent>
        </Attachment>
      ))}
    </AttachmentGroup>
  );
}

// O conteúdo do balão: os pontos enquanto a resposta não trouxe texto, o
// Markdown do outro lado ou o texto da pessoa, com as quebras de linha dela.
function ChatBody({ message, markdown }: { message: ChatMessage; markdown: boolean }) {
  const { content, status, role } = message;
  const streaming = status === "streaming";
  if (streaming && (content === "" || content === undefined || content === null)) {
    return <ChatDots />;
  }
  if (typeof content === "string" && role !== "user" && markdown) {
    return <Markdown streaming={streaming}>{content}</Markdown>;
  }
  return typeof content === "string" ? (
    <span className="whitespace-pre-wrap">{content}</span>
  ) : (
    content
  );
}

export interface ChatMessageViewProps {
  row: ChatRow;
  /** O desenho das mensagens do outro lado: balão suave ou texto corrido. */
  variant: "tonal" | "plain";
  markdown: boolean;
  actions: readonly ActionConfig[];
  onRetry: ((message: ChatMessage) => void) | undefined;
  classNames: Parts;
}

/** Uma mensagem: foto e nome do grupo, balão, anexos, erro com "Tentar de novo", hora e ações. */
export function ChatMessageView({
  row,
  variant,
  markdown,
  actions,
  onRetry,
  classNames,
}: ChatMessageViewProps) {
  const { messages: texts, icons } = useKit();
  const { formatDate } = useFormat();
  const { message, first, last } = row;
  const { role, status, author } = message;
  const mine = role === "user";
  const date = chatMessageDate(message);
  const time = last && date ? formatDate(date, "time") : undefined;
  const failed = status === "error";
  const shown = actions.filter((action) => action.show !== false);
  const plain = !mine && variant === "plain";
  const hasFooter = status === "sending" || time !== undefined || shown.length > 0;

  return (
    <Message align={mine ? "end" : "start"} className={cn("text-ui", classNames?.message)}>
      {!mine && author && (
        // A foto fica na última mensagem do grupo; as outras guardam o lugar dela.
        <MessageAvatar className={cn("bg-transparent", !last && "invisible", classNames?.avatar)}>
          {last ? (
            <Avatar name={author.name} src={author.src} size="sm" alt="" />
          ) : (
            <span className="block size-8" />
          )}
        </MessageAvatar>
      )}
      <MessageContent>
        {!mine && author && first && (
          <MessageHeader className={cn("text-meta", classNames?.author)}>
            {author.name}
          </MessageHeader>
        )}
        <Bubble
          // `secondary`: o balão do outro lado aparece também sobre um painel de fundo apagado.
          variant={mine ? "default" : plain ? "ghost" : "secondary"}
          className={cn(status === "sending" && "opacity-70", classNames?.bubble)}
        >
          <BubbleContent className="text-ui">
            <ChatBody message={message} markdown={markdown} />
          </BubbleContent>
        </Bubble>
        {message.attachments && message.attachments.length > 0 && (
          <ChatFiles files={message.attachments} end={mine} className={classNames?.attachments} />
        )}
        {failed && (
          <div
            className={cn(
              "flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 text-meta text-state-danger-foreground",
              // A falha fica do lado da mensagem que falhou.
              mine && "justify-end self-end text-end",
              classNames?.error,
            )}
          >
            <span className="min-w-0 break-words">{message.error ?? texts.chatSendFailed}</span>
            {onRetry && (
              <Button
                variant="text"
                color="neutral"
                size="sm"
                prependIcon={icons.retry}
                onClick={() => onRetry(message)}
              >
                {texts.retry}
              </Button>
            )}
          </div>
        )}
        {hasFooter && (
          <MessageFooter className={cn("gap-2 px-0 text-meta font-normal", classNames?.meta)}>
            {status === "sending" && <span>{texts.chatSending}</span>}
            {time !== undefined && status !== "sending" && (
              <time dateTime={date?.toISOString()} className="tabular-nums">
                {time}
              </time>
            )}
            {shown.length > 0 && (
              <span
                className={cn(
                  // No mouse, as ações aparecem ao passar ou ao focar; no toque, ficam à vista.
                  "flex items-center opacity-0 transition-opacity duration-(--duration-fast) ease-enter group-focus-within/message:opacity-100 group-hover/message:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100",
                  classNames?.actions,
                )}
              >
                {shown.map((action) => (
                  <ChatAction key={action.id} action={action} />
                ))}
              </span>
            )}
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  );
}

/** A linha inteira da lista: a marca do dia (quando muda) e a mensagem, ou o recado do sistema. */
export function ChatRowView(props: ChatMessageViewProps & { content: ReactNode }) {
  const { formatDate } = useFormat();
  const { row, classNames, content } = props;
  const { message, day } = row;
  return (
    <>
      {day && (
        <MessageScrollerItem data-slot="chat-marker" className={classNames?.marker}>
          <ChatMarker>
            <time dateTime={day.toISOString().slice(0, 10)}>{formatDate(day, "date")}</time>
          </ChatMarker>
        </MessageScrollerItem>
      )}
      <MessageScrollerItem
        data-slot="chat-message"
        data-role={message.role}
        data-status={message.status}
        messageId={message.id}
      >
        {content}
      </MessageScrollerItem>
    </>
  );
}
