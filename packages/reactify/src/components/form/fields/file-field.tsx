import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type ReactElement,
  type Ref,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { z } from "zod";

import type {
  FieldConfig,
  FieldRendererProps,
  FieldUploads,
  FileUploadState,
} from "../field-types";
import { useConventionalField, useLocalUploads, type ConventionalProps } from "./conventional";
import { Button } from "../../actions/button/button";
import { formatBytes } from "../../../lib/format";
import { LoadingBorder } from "../../../lib/loading-border";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages";
import { listItemPresence } from "../../../lib/presence";
import { cn } from "../../../lib/utils";
import { Progress } from "../../feedback/progress/progress";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { describedBy, FieldFrame, labelId, useFieldClassNames } from "./field-frame";

export type FileFieldConfig = Extract<FieldConfig, { type: "file" }>;

// O valor que chega do formulário passa por aqui: só uma lista de `File` é
// valor do campo (vazio, `undefined` ou `[]`).
const valueSchema = z.array(z.instanceof(File)).optional();

function readFiles(value: unknown, name: string): File[] {
  const parsed = valueSchema.safeParse(value ?? undefined);
  if (!parsed.success) {
    throw new Error(
      `O campo de arquivo "${name}" recebeu um valor que não é File[]: ${String(value)}.`,
    );
  }
  return parsed.data ?? [];
}

/**
 * O arquivo é de um tipo do `accept` (a mesma sintaxe do `<input type="file">`):
 * extensão (".pdf"), tipo ("application/pdf") ou família ("image/*").
 */
function acceptsFile(accept: string, file: File): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) => {
      if (token.startsWith(".")) return name.endsWith(token);
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
      return type === token;
    });
}

// Chave estável por arquivo (identidade do `File`), para o item que sai da
// lista animar a saída sem os vizinhos trocarem de chave.
const fileKeys = new WeakMap<File, number>();
let lastFileKey = 0;

function fileKey(file: File): number {
  let key = fileKeys.get(file);
  if (key === undefined) {
    lastFileKey += 1;
    key = lastFileKey;
    fileKeys.set(file, key);
  }
  return key;
}

/** Mesma lista: os mesmos `File`, na mesma ordem (o formulário pode copiar o array). */
function sameFiles(a: readonly File[], b: readonly File[]) {
  return a.length === b.length && a.every((file, index) => file === b[index]);
}

interface Rejected {
  key: number;
  file: File;
  reason: string;
}

/**
 * Separa os arquivos que entram dos recusados, com o motivo de cada recusa,
 * na ordem tipo, tamanho, quantidade. Sem `multiple`, cabe um arquivo e ele
 * substitui o atual.
 */
function sortIncoming(
  config: FileFieldConfig,
  current: readonly File[],
  incoming: readonly File[],
  messages: KitMessages,
  locale: string,
) {
  const limit = config.multiple ? config.maxFiles : 1;
  let count = config.multiple ? current.length : 0;
  const accepted: File[] = [];
  const rejected: { file: File; reason: string }[] = [];
  for (const file of incoming) {
    let reason: string | undefined;
    if (config.accept !== undefined && !acceptsFile(config.accept, file)) {
      reason = messages.fileTypeNotAccepted(config.accept);
    } else if (config.maxSize !== undefined && file.size > config.maxSize) {
      reason = messages.fileTooLarge(formatBytes(config.maxSize, locale));
    } else if (limit !== undefined && count >= limit) {
      reason = messages.fileTooMany(limit);
    }
    if (reason) {
      rejected.push({ file, reason });
    } else {
      accepted.push(file);
      count += 1;
    }
  }
  return { accepted, rejected };
}

/**
 * O estado do campo além do valor: os recusados (fora do valor, à vista com
 * o motivo). O envio de cada arquivo aceito, quando há `upload`, é do
 * formulário (`uploads`), para sobreviver ao campo desmontar.
 */
function useFileList(
  config: FileFieldConfig,
  files: File[],
  onChange: (value: File[]) => void,
  uploads: FieldUploads,
) {
  const { messages, locale } = useKit();
  const [rejected, setRejected] = useState<Rejected[]>([]);
  const nextKey = useRef(0);
  // A lista que este campo pôs no formulário por último. Lista que muda sem
  // ter vindo daqui (`form.reset`, nova sessão do diálogo) tira os recusados.
  const [emitted, setEmitted] = useState(files);
  const [seen, setSeen] = useState(files);
  if (!sameFiles(seen, files)) {
    setSeen(files);
    if (!sameFiles(files, emitted)) setRejected([]);
  }

  // O envio de arquivo que saiu do valor (removido, substituído, `reset`)
  // sai do formulário; o resultado tardio dele é ignorado.
  const { keepOnly } = uploads;
  useEffect(() => {
    keepOnly(files);
  }, [files, keepOnly]);

  const emit = (next: File[]) => {
    setEmitted(next);
    onChange(next);
  };

  const upload = (file: File) => {
    if (config.upload) uploads.start(file, config.upload);
  };

  const add = (picked: File[]) => {
    // O mesmo `File` duas vezes (soltar de novo o que já está) não duplica.
    const incoming = config.multiple ? picked.filter((file) => !files.includes(file)) : picked;
    if (incoming.length === 0) return;
    const sorted = sortIncoming(config, files, incoming, messages, locale);
    const tagged = sorted.rejected.map((entry) => ({ ...entry, key: nextKey.current++ }));
    setRejected((current) => (config.multiple ? [...current, ...tagged] : tagged));
    // Sem `multiple`, a escolha recusada não tira o arquivo válido atual.
    const next = config.multiple
      ? [...files, ...sorted.accepted]
      : sorted.accepted.length > 0
        ? sorted.accepted
        : files;
    if (!sameFiles(next, files)) emit(next);
    sorted.accepted.forEach(upload);
  };

  const remove = (file: File) => emit(files.filter((current) => current !== file));

  const dismiss = (key: number) =>
    setRejected((current) => current.filter((entry) => entry.key !== key));

  return { rejected, add, remove, dismiss, retry: upload };
}

/** Miniatura da imagem (URL de objeto, revogada ao sair) ou o ícone de arquivo. */
function FilePreview({ file }: { file: File }) {
  const image = file.type.startsWith("image/");
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!image) return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, image]);
  return (
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-muted text-muted-foreground">
      {image && url ? (
        <img src={url} alt="" className="size-full object-cover" />
      ) : (
        <KitIcon name="file" className="[&_svg]:size-5!" />
      )}
    </span>
  );
}

function FileItem({
  file,
  error,
  upload,
  onRetry,
  onRemove,
  className,
  disabled,
  readonly,
}: {
  file: File;
  error?: string;
  upload?: FileUploadState;
  onRetry?: () => void;
  onRemove: () => void;
  className?: string;
  /** Desabilitado: remover e tentar de novo ficam desabilitados. */
  disabled?: boolean;
  /** Só leitura: a lista só mostra; remover e tentar de novo não aparecem. */
  readonly?: boolean;
}) {
  const { messages, locale, icons } = useKit();
  const id = useId();
  const nameId = `${id}-name`;
  const errorId = `${id}-error`;
  return (
    <motion.li
      {...listItemPresence()}
      className={cn(
        "flex items-center gap-3 rounded-sm border border-border bg-card px-3 py-2",
        className,
      )}
    >
      <FilePreview file={file} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span id={nameId} className="min-w-0 text-ui break-all text-foreground">
            {file.name}
          </span>
          <span className="text-meta text-muted-foreground tabular-nums">
            {formatBytes(file.size, locale)}
          </span>
        </div>
        {upload?.status === "uploading" && (
          <Progress
            label={messages.fileUploading(file.name)}
            value={Math.round(upload.ratio * 100)}
            hideLabel
            className="gap-1 [&_[data-slot=progress-value]]:text-meta"
          />
        )}
        {error && (
          <p
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-ui text-destructive"
          >
            <KitIcon name="fieldError" className="mt-0.5 [&_svg]:size-4!" />
            <span className="break-words">{error}</span>
          </p>
        )}
        {/* Sob o erro, não ao lado: na coluna estreita o nome não se espreme. */}
        {onRetry && !readonly && (
          <Button
            variant="text"
            color="neutral"
            size="sm"
            disabled={disabled}
            // O nome é a ação; o arquivo e o erro entram na descrição.
            aria-describedby={`${nameId} ${errorId}`}
            className="self-start"
            onClick={onRetry}
          >
            {icons.retry}
            {messages.retry}
          </Button>
        )}
      </div>
      {!readonly && (
        <Button
          variant="text"
          color="neutral"
          size="icon"
          disabled={disabled}
          aria-label={messages.removeFile(file.name)}
          className="md:size-8"
          onClick={onRemove}
        >
          {icons.close}
        </Button>
      )}
    </motion.li>
  );
}

/**
 * Arquivos: uma área de soltar que é botão (clique, Enter ou espaço abrem o
 * seletor; o `<input type="file">` escondido guarda `accept` e `multiple`) e
 * a lista dos arquivos, cada um com miniatura (imagem) ou ícone, nome,
 * tamanho no `locale` do `KitProvider`, o próprio erro e o botão de remover.
 *
 * Arquivo recusado (`accept`, `maxSize`, `maxFiles`) fica na lista com o
 * motivo e fora do valor; nenhum some em silêncio. Com `upload`, cada arquivo
 * aceito sobe ao entrar, com barra de progresso; se falhar, mostra o erro e
 * "Tentar de novo". O estado do envio é do formulário (`uploads`): o campo
 * que desmonta e remonta (etapa do `FormDialog`, `show`) mostra o estado
 * real, e enquanto houver envio em andamento ou que falhou o formulário não
 * envia, com o motivo no campo. Com `loading`, a área fica `aria-busy` e um
 * traço percorre a borda dela.
 *
 * Partes: da chave `Field`, `label`, `hint` e `error`; próprias
 * (`fileFieldParts`, chave `FileField`), `dropzone` (a área de soltar) e
 * `file` (cada arquivo da lista, aceito ou recusado).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 */
export function FileFieldRenderer({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  uploads,
  disabled,
  readonly,
  required,
  className,
}: FieldRendererProps<FileFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("FileField", { classNames: config.classNames }).classNames;
  const files = readFiles(value, config.name);
  const list = useFileList(config, files, onChange, uploads);
  const picker = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const promptId = `${id}-prompt`;

  // Sem escolha de arquivo: o seletor não abre e o que se solta é descartado.
  const locked = disabled || readonly;

  const drop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);
    if (locked) return;
    list.add(Array.from(event.dataTransfer.files));
  };

  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      labelMode="group"
      classNames={classNames}
    >
      <button
        type="button"
        id={id}
        ref={inputRef as Ref<HTMLButtonElement>}
        disabled={disabled}
        // `aria-readonly` não vale em botão: só leitura vira "indisponível" (o
        // botão segue focável e o clique não abre o seletor).
        aria-disabled={readonly || undefined}
        data-readonly={readonly || undefined}
        // O nome é o rótulo do campo com o texto visível da área.
        aria-labelledby={`${labelId(id)} ${promptId}`}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        aria-invalid={!!error || undefined}
        aria-busy={config.loading || undefined}
        data-dragging={dragging || undefined}
        onClick={() => {
          if (!readonly) picker.current?.click();
        }}
        onBlur={onBlur}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!locked) setDragging(true);
        }}
        // Sem o `preventDefault` aqui, o navegador não deixa soltar.
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          const next = event.relatedTarget;
          if (next instanceof Node && event.currentTarget.contains(next)) return;
          setDragging(false);
        }}
        onDrop={drop}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-input px-4 py-6 text-center outline-none transition-[background-color,border-color,box-shadow]",
          "hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush",
          "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
          "data-dragging:border-solid data-dragging:border-ring data-dragging:bg-accent",
          config.loading && "motion-loading-border [--loading-radius:var(--radius-sm)]",
          // Só leitura: segue legível e focável, só deixa de parecer clicável.
          readonly && "cursor-default hover:bg-transparent",
          disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
          own?.dropzone,
        )}
      >
        {config.loading && <LoadingBorder shape="box" />}
        <KitIcon name="upload" className="text-muted-foreground [&_svg]:size-5!" />
        <span id={promptId} className="text-ui text-foreground">
          {dragging ? messages.fileDropActive : messages.fileDropPrompt(!!config.multiple)}
        </span>
      </button>
      <input
        ref={picker}
        type="file"
        name={config.name}
        accept={config.accept}
        multiple={config.multiple}
        disabled={disabled}
        // O botão acima é o controle; este só abre o seletor do sistema.
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(event) => {
          list.add(Array.from(event.target.files ?? []));
          // Escolher o mesmo arquivo de novo dispara a troca outra vez.
          event.target.value = "";
        }}
      />
      <ul aria-label={messages.fileList} className="flex flex-col gap-2 empty:hidden">
        <AnimatePresence initial={false}>
          {files.map((file) => {
            const upload = uploads.states.get(file);
            return (
              <FileItem
                key={`file-${fileKey(file)}`}
                file={file}
                upload={upload}
                error={upload?.status === "failed" ? messages.fileUploadFailed : undefined}
                onRetry={upload?.status === "failed" ? () => list.retry(file) : undefined}
                onRemove={() => list.remove(file)}
                className={own?.file}
                disabled={disabled}
                readonly={readonly}
              />
            );
          })}
          {list.rejected.map((entry) => (
            <FileItem
              key={`rejected-${entry.key}`}
              file={entry.file}
              error={entry.reason}
              onRemove={() => list.dismiss(entry.key)}
              className={own?.file}
              disabled={disabled}
              readonly={readonly}
            />
          ))}
        </AnimatePresence>
      </ul>
    </FieldFrame>
  );
}

/** Props do `FileField`: a config do tipo `file` mais o contrato de valor (lista de `File`, vazia `[]`). */
export type FileFieldProps = ConventionalProps<FileFieldConfig, File[]> & {
  /**
   * Chamado quando o estado agregado do envio muda: `uploading` com algum
   * arquivo subindo, `failed` com algum que falhou (e segue na lista). Nunca
   * repete o mesmo estado. Fora do `FormBuilder` nada bloqueia o envio do
   * formulário: use isto para desabilitar o botão de enviar enquanto
   * `uploading` ou `failed` for `true`.
   */
  onUploadStateChange?: (state: { uploading: boolean; failed: boolean }) => void;
};

/**
 * Arquivos fora do `FormBuilder`, com a mesma área de soltar, as mesmas
 * recusas (`accept`, `maxSize`, `maxFiles`) e o mesmo envio (`upload`, com
 * progresso e "Tentar de novo") do campo `file` do formulário. O estado do
 * envio fica no próprio campo: sem formulário, nada bloqueia o envio de quem
 * usa. Controlado com `value`, não controlado com `defaultValue`; o
 * `onChange` recebe a lista de `File` (`[]` ao esvaziar). Com `upload`, nada
 * bloqueia o envio de quem usa: bloqueie com `onUploadStateChange`. Serve direto no
 * `Controller` do react-hook-form (`{...field}`).
 *
 * @example <FileField label="Nota fiscal" accept=".pdf" maxSize={2_000_000} />
 */
export function FileField({ onUploadStateChange, ...props }: FileFieldProps): ReactElement {
  const uploads = useLocalUploads();
  const statuses = [...uploads.states.values()].map((state) => state.status);
  const uploading = statuses.includes("uploading");
  const failed = statuses.includes("failed");
  // Último estado avisado: o mesmo estado não é avisado de novo.
  const notified = useRef({ uploading: false, failed: false });
  useEffect(() => {
    const last = notified.current;
    if (last.uploading === uploading && last.failed === failed) return;
    notified.current = { uploading, failed };
    onUploadStateChange?.({ uploading, failed });
  }, [uploading, failed, onUploadStateChange]);
  return (
    <FileFieldRenderer
      {...useConventionalField<FileFieldConfig, File[]>("file", props, [])}
      uploads={uploads}
    />
  );
}
