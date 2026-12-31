import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";

import { Button } from "../../actions/button/button";
import type { ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "../../../primitives/attachment";
import { InputGroup, InputGroupAddon, InputGroupTextarea } from "../../../primitives/input-group";
import type { ChatPart } from "./chat";

// O campo da conversa: o texto, os arquivos escolhidos e o botão de enviar
// (ou de parar, com a resposta em curso). Interno da peça.

export interface ChatComposerProps {
  /** O nome acessível do campo. */
  label: string;
  value: string | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
  onSend: (text: string, files: File[]) => void;
  onStop: (() => void) | undefined;
  /** Resposta em curso: Enter não envia, e o botão vira "Parar" quando há `onStop`. */
  busy: boolean;
  disabled: boolean | string;
  placeholder: string | undefined;
  maxLength: number | undefined;
  /** Liga o botão de anexar. */
  attachments: boolean;
  accept: string | undefined;
  autoFocus: boolean;
  /** Conteúdo depois do campo (uma nota, um seletor do app). */
  footer: ReactNode;
  classNames: ClassNames<ChatPart> | undefined;
}

function fileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

// Os arquivos escolhidos para a mensagem, cada um com o "remover".
function ComposerFiles({ files, onRemove }: { files: File[]; onRemove: (file: File) => void }) {
  const { messages, icons } = useKit();
  const { formatBytes } = useFormat();
  if (files.length === 0) return null;
  return (
    <AttachmentGroup aria-label={messages.chatAttachments}>
      {files.map((file) => (
        <Attachment key={fileKey(file)} size="sm">
          <AttachmentMedia>{icons.file}</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file.name}</AttachmentTitle>
            <AttachmentDescription>{formatBytes(file.size)}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              aria-label={messages.removeFile(file.name)}
              onClick={() => onRemove(file)}
            >
              {icons.close}
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
    </AttachmentGroup>
  );
}

// O botão de anexar e o seletor de arquivo escondido que ele abre.
function AttachButton({
  accept,
  disabled,
  onPick,
}: {
  accept: string | undefined;
  disabled: boolean;
  onPick: (files: FileList | null) => void;
}) {
  const { messages, icons } = useKit();
  const picker = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        accept={accept}
        tabIndex={-1}
        onChange={(event) => {
          onPick(event.target.files);
          // O mesmo arquivo pode ser escolhido de novo depois de removido.
          event.target.value = "";
        }}
      />
      <Button
        variant="text"
        color="neutral"
        size="icon"
        aria-label={messages.chatAttach}
        disabled={disabled}
        onClick={() => picker.current?.click()}
      >
        {icons.attach}
      </Button>
    </>
  );
}

// A linha abaixo do campo: o motivo do desabilitado e o contador de caracteres.
function ComposerNote({
  reason,
  reasonId,
  counterId,
  length,
  maxLength,
}: {
  reason: string | undefined;
  reasonId: string;
  counterId: string;
  length: number;
  maxLength: number | undefined;
}) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  if (reason === undefined && maxLength === undefined) return null;
  const over = maxLength !== undefined && length > maxLength;
  return (
    <div className="flex min-w-0 items-baseline gap-3 px-1 text-meta text-muted-foreground">
      {reason && (
        <span id={reasonId} className="min-w-0 break-words">
          {reason}
        </span>
      )}
      {maxLength !== undefined && (
        <span
          id={counterId}
          className={cn("ms-auto shrink-0 tabular-nums", over && "text-state-danger-foreground")}
        >
          {over
            ? messages.chatTooLong(formatCount(maxLength), maxLength)
            : `${formatCount(length)}/${formatCount(maxLength)}`}
        </span>
      )}
    </div>
  );
}

/** A composição: Enter envia, Shift+Enter quebra a linha, e o foco volta ao campo. */
export function ChatComposer({
  label,
  value: valueProp,
  defaultValue,
  onValueChange,
  onSend,
  onStop,
  busy,
  disabled,
  placeholder,
  maxLength,
  attachments,
  accept,
  autoFocus,
  footer,
  classNames,
}: ChatComposerProps) {
  const { messages, icons } = useKit();
  const [text, setText] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange,
    name: "Chat.value",
  });
  const [files, setFiles] = useState<File[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const counterId = useId();
  const reasonId = useId();

  const off = disabled !== false;
  const reason = typeof disabled === "string" ? disabled : undefined;
  const over = maxLength !== undefined && text.length > maxLength;
  const blank = text.trim() === "" && files.length === 0;
  const canSend = !off && !busy && !blank && !over;
  const describedBy = [maxLength !== undefined ? counterId : "", reason ? reasonId : ""]
    .filter(Boolean)
    .join(" ");

  const send = () => {
    if (!canSend) return;
    onSend(text.trim(), files);
    setText("");
    setFiles([]);
    // O foco volta ao campo: a conversa segue sem caçar o cursor.
    input.current?.focus();
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter no meio da composição do teclado (IME) escolhe a palavra, não envia.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };
  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((current) => {
      const known = new Set(current.map(fileKey));
      return [...current, ...[...list].filter((file) => !known.has(fileKey(file)))];
    });
  };

  return (
    <form
      data-slot="chat-composer"
      data-busy={busy || undefined}
      data-disabled={off || undefined}
      onSubmit={onSubmit}
      className={cn("flex min-w-0 flex-col gap-2", classNames?.composer)}
    >
      <ComposerFiles
        files={files}
        onRemove={(file) => {
          setFiles((current) => current.filter((each) => each !== file));
          input.current?.focus();
        }}
      />
      {/* Uma linha só: anexar, o campo (que cresce com o texto) e enviar, presos embaixo. */}
      <InputGroup className="h-auto items-end bg-background">
        {attachments && (
          <InputGroupAddon align="inline-start" className="py-1">
            <AttachButton accept={accept} disabled={off} onPick={addFiles} />
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          ref={input}
          rows={1}
          aria-label={label}
          aria-invalid={over || undefined}
          aria-describedby={describedBy || undefined}
          enterKeyHint="send"
          autoFocus={autoFocus}
          disabled={off}
          placeholder={placeholder ?? messages.chatPlaceholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          className={cn("max-h-40 min-h-11 py-2.5 text-ui", classNames?.input)}
        />
        <InputGroupAddon align="inline-end" className="py-1">
          {busy && onStop ? (
            <Button
              variant="outlined"
              color="neutral"
              size="icon"
              aria-label={messages.chatStop}
              onClick={onStop}
              className={classNames?.send}
            >
              {icons.stop}
            </Button>
          ) : (
            <Button
              type="submit"
              variant="flat"
              color="primary"
              size="icon"
              aria-label={messages.chatSend}
              disabled={!canSend}
              className={classNames?.send}
            >
              {/* O aviãozinho aponta para o fim da linha: espelha em RTL. */}
              <span className="inline-flex rtl:-scale-x-100">{icons.send}</span>
            </Button>
          )}
        </InputGroupAddon>
      </InputGroup>
      <ComposerNote
        reason={reason}
        reasonId={reasonId}
        counterId={counterId}
        length={text.length}
        maxLength={maxLength}
      />
      {footer}
    </form>
  );
}
