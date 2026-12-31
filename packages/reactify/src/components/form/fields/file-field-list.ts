import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import type { ExistingFile, FieldUploads, FileFieldItem } from "../field-types";
import { formatBytes } from "../../../lib/format";
import type { KitMessages } from "../../../lib/messages";
import { useKit } from "../../../lib/kit-provider";
import type { FileFieldConfig } from "./file-field";

// O valor lido, as regras de aceite e a lista em edição do `FileFieldRenderer`. Interno.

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

export function readItems(value: unknown, name: string): FileFieldItem[] {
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
export function isExistingFile(item: FileFieldItem): item is ExistingFile {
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

export function fileKey(item: FileFieldItem): string {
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
export function useFileList(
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
