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
  ExistingFile,
  FieldConfig,
  FieldRendererProps,
  FieldUploads,
  FileFieldItem,
  FileUploadState,
} from "../field-types";
import { useConventionalField, useLocalUploads, type ConventionalProps } from "./conventional";
import { Button } from "../../actions/button/button";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { formatBytes } from "../../../lib/format";
import { LoadingBorder } from "../../../lib/loading-border";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages";
import { listItemPresence } from "../../../lib/presence";
import { cn } from "../../../lib/utils";
import { Progress } from "../../feedback/progress/progress";
import { useKitDefaults } from "../../../lib/kit-defaults";
import {
  describedBy,
  FieldBox,
  fieldControlAttrs,
  FieldFrame,
  labelId,
  useFieldClassNames,
} from "./field-frame";

export type FileFieldConfig = Extract<FieldConfig, { type: "file" }>;

// O valor que chega do formulário passa por aqui: só uma lista de `File` e de
// `ExistingFile` é valor do campo (vazio, `undefined` ou `[]`).
const valueSchema = z
  .array(
    z.union([
      z.instanceof(File),
      z.looseObject({ name: z.string(), url: z.string(), size: z.number().optional() }),
    ]),
  )
  .optional();

function readItems(value: unknown, name: string): FileFieldItem[] {
  const parsed = valueSchema.safeParse(value ?? undefined);
  if (!parsed.success) {
    throw new Error(
      `O campo de arquivo "${name}" recebeu um valor que não é (File | ExistingFile)[]: ${String(value)}.`,
    );
  }
  // O próprio valor, não a cópia da validação: a identidade de cada item é a
  // chave dele na lista e no envio.
  return (value ?? []) as FileFieldItem[];
}

/** O item é um arquivo que já está no servidor (não um `File` escolhido agora). */
function isExistingFile(item: FileFieldItem): item is ExistingFile {
  return !(item instanceof File);
}

/** Só os `File` do valor: os existentes não sobem nem têm estado de envio. */
function onlyFiles(items: readonly FileFieldItem[]): File[] {
  return items.filter((item): item is File => item instanceof File);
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

// Chave estável por `File` (identidade), para o item que sai da lista animar
// a saída sem os vizinhos trocarem de chave.
const fileKeys = new WeakMap<File, number>();
let lastFileKey = 0;

function fileKey(item: FileFieldItem): string {
  // O formulário pode copiar o objeto do `ExistingFile` a cada leitura: ele
  // se identifica pelo endereço, não pela identidade do objeto.
  if (isExistingFile(item)) return `existing-${item.url}-${item.name}`;
  let key = fileKeys.get(item);
  if (key === undefined) {
    lastFileKey += 1;
    key = lastFileKey;
    fileKeys.set(item, key);
  }
  return `file-${key}`;
}

/** O mesmo item: o mesmo `File`, ou o `ExistingFile` de mesmo endereço e nome. */
function sameItem(a: FileFieldItem, b: FileFieldItem) {
  if (a === b) return true;
  return isExistingFile(a) && isExistingFile(b) && a.url === b.url && a.name === b.name;
}

/** Mesma lista: os mesmos itens, na mesma ordem (o formulário pode copiar o array). */
function sameFiles(a: readonly FileFieldItem[], b: readonly FileFieldItem[]) {
  return a.length === b.length && a.every((item, index) => sameItem(item, b[index]));
}

interface Rejected {
  key: number;
  file: File;
  reason: string;
}

/**
 * Separa os arquivos que entram dos recusados, com o motivo de cada recusa,
 * na ordem tipo, tamanho, quantidade. Sem `multiple`, cabe um arquivo e ele
 * substitui o atual. Os existentes contam na quantidade.
 */
function sortIncoming(
  config: FileFieldConfig,
  current: readonly FileFieldItem[],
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
  files: FileFieldItem[],
  onChange: (value: FileFieldItem[]) => void,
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
    keepOnly(onlyFiles(files));
  }, [files, keepOnly]);

  const emit = (next: FileFieldItem[]) => {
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

  const remove = (item: FileFieldItem) => emit(files.filter((current) => current !== item));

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
  file: item,
  error,
  upload,
  onRetry,
  onRemove,
  className,
  disabled,
  readonly,
}: {
  /** Um `File` escolhido agora ou um `ExistingFile` (nome com link, sem envio). */
  file: FileFieldItem;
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
      data-slot="file-field-file"
      className={cn(
        "flex items-center gap-3 rounded-sm border border-border bg-card px-3 py-2",
        className,
      )}
    >
      {isExistingFile(item) ? (
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-muted text-muted-foreground">
          <KitIcon name="file" className="[&_svg]:size-5!" />
        </span>
      ) : (
        <FilePreview file={item} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          {isExistingFile(item) ? (
            <a
              id={nameId}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 text-ui break-all text-foreground underline underline-offset-2 hover:text-primary focus-visible:rounded-xs focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {item.name}
            </a>
          ) : (
            <span id={nameId} className="min-w-0 text-ui break-all text-foreground">
              {item.name}
            </span>
          )}
          {item.size !== undefined && (
            <span className="text-meta text-muted-foreground tabular-nums">
              {formatBytes(item.size, locale)}
            </span>
          )}
        </div>
        {upload?.status === "uploading" && (
          <Progress
            label={messages.fileUploading(item.name)}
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
          aria-label={messages.removeFile(item.name)}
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
 * O controle do `layout: "input"`: a moldura de campo com o botão "Escolher
 * arquivo" (o controle, que leva o `id` e o foco de erro) e os nomes dos
 * arquivos, cortados com tooltip quando não cabem.
 */
function FileInputBox({
  config,
  id,
  inputRef,
  names,
  error,
  disabled,
  readonly,
  className,
  onBlur,
  onPick,
}: {
  config: FileFieldConfig;
  id: string;
  inputRef: Ref<HTMLElement>;
  names: string;
  error?: string[];
  disabled: boolean;
  readonly: boolean;
  className?: string;
  onBlur: () => void;
  onPick: () => void;
}) {
  const { messages } = useKit();
  return (
    <FieldBox
      readonly={readonly}
      disabled={disabled}
      loading={config.loading}
      className={className}
    >
      <Button
        {...fieldControlAttrs(config.loading)}
        type="button"
        id={id}
        ref={inputRef as Ref<HTMLButtonElement>}
        variant="text"
        color="neutral"
        disabled={disabled}
        // Só leitura vira "indisponível": o botão segue focável e o clique não
        // abre o seletor.
        aria-disabled={readonly || undefined}
        // O nome é o rótulo do campo com o texto do botão.
        aria-labelledby={`${labelId(id)} ${id}`}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        aria-invalid={!!error || undefined}
        className="m-0.5 shrink-0 self-center"
        onClick={() => {
          if (!readonly) onPick();
        }}
        onBlur={onBlur}
      >
        {messages.fileChoose(!!config.multiple)}
      </Button>
      <TruncatedText
        text={names || messages.fileNone}
        className={cn(
          "min-w-0 flex-1 self-center py-2 pr-3 pl-1 text-ui tabular-nums",
          names ? "text-foreground" : "text-muted-foreground",
        )}
      />
    </FieldBox>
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
 * O valor aceita `ExistingFile` (arquivo que já está no servidor) ao lado dos
 * `File`: ele aparece na lista com link para `url` (nova aba) e botão de
 * remover, não passa por `upload`, `accept` nem `maxSize` e conta no
 * `maxFiles`. Com `layout: "input"`, o campo é uma moldura com o botão
 * "Escolher arquivo" e os nomes, em vez da área de soltar: a parte `dropzone`
 * só vale no layout `dropzone`, e a moldura do `input` recebe a parte `box` da
 * chave `Field`.
 *
 * Partes: da chave `Field`, `label`, `hint` e `error`; próprias
 * (`fileFieldParts`, chave `FileField`), `dropzone` (a área de soltar) e
 * `file` (cada arquivo da lista, aceito ou recusado).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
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
  rootProps,
}: FieldRendererProps<FileFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("FileField", { classNames: config.classNames }).classNames;
  const files = readItems(value, config.name);
  const list = useFileList(config, files, onChange, uploads);
  const picker = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const promptId = `${id}-prompt`;
  const inputLayout = config.layout === "input";
  const names = files.map((item) => item.name).join(", ");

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
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      labelMode="group"
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      {inputLayout ? (
        <FileInputBox
          config={config}
          id={id}
          inputRef={inputRef}
          names={names}
          error={error}
          disabled={disabled}
          readonly={readonly}
          className={classNames?.box}
          onBlur={onBlur}
          onPick={() => picker.current?.click()}
        />
      ) : (
        <button
          type="button"
          id={id}
          ref={inputRef as Ref<HTMLButtonElement>}
          disabled={disabled}
          // `aria-readonly` não vale em botão: só leitura vira "indisponível" (o
          // botão segue focável e o clique não abre o seletor).
          aria-disabled={readonly || undefined}
          data-slot="file-field-dropzone"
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
      )}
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
      <FileItems
        files={files}
        list={list}
        uploads={uploads}
        className={own?.file}
        disabled={disabled}
        readonly={readonly}
      />
    </FieldFrame>
  );
}

/** A lista do campo: os arquivos do valor (com o envio de cada `File`) e os recusados. */
function FileItems({
  files,
  list,
  uploads,
  className,
  disabled,
  readonly,
}: {
  files: FileFieldItem[];
  list: ReturnType<typeof useFileList>;
  uploads: FieldUploads;
  className?: string;
  disabled: boolean;
  readonly: boolean;
}) {
  const { messages } = useKit();
  return (
    <ul aria-label={messages.fileList} className="flex flex-col gap-2 empty:hidden">
      <AnimatePresence initial={false}>
        {files.map((file) => {
          // Só `File` sobe: o existente não tem estado de envio.
          const upload = file instanceof File ? uploads.states.get(file) : undefined;
          return (
            <FileItem
              key={fileKey(file)}
              file={file}
              upload={upload}
              error={upload?.status === "failed" ? messages.fileUploadFailed : undefined}
              onRetry={
                file instanceof File && upload?.status === "failed"
                  ? () => list.retry(file)
                  : undefined
              }
              onRemove={() => list.remove(file)}
              className={className}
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
            className={className}
            disabled={disabled}
            readonly={readonly}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}

/**
 * Props do `FileField`: a config do tipo `file` mais o contrato de valor (lista
 * de `File` e, na edição, de `ExistingFile`; vazia `[]`).
 */
export type FileFieldProps = ConventionalProps<FileFieldConfig, FileFieldItem[]> & {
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
 * `onChange` recebe a lista de `File` e `ExistingFile` (`[]` ao esvaziar). Com `upload`, nada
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
      {...useConventionalField<FileFieldConfig, FileFieldItem[]>("file", props, [])}
      uploads={uploads}
    />
  );
}
