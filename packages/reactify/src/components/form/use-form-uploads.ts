import { useCallback, useRef, useState, type RefObject } from "react";
import { get, type FieldValues, type UseFormReturn } from "react-hook-form";

import type { FieldUploads, FileUpload, FileUploadState } from "./field-types";
import type { KitMessages } from "../../lib/messages";

type UploadStates = ReadonlyMap<File, FileUploadState>;

/**
 * O motivo de o campo não poder enviar, pelos arquivos do valor: envio em
 * andamento vem antes de envio que falhou (o andamento pode ainda dar certo).
 * Arquivo sem estado (valor inicial, campo sem `upload`) não bloqueia.
 */
function uploadBlock(states: UploadStates, value: unknown, messages: KitMessages) {
  if (!Array.isArray(value)) return undefined;
  const statuses = value.map((file: unknown) =>
    file instanceof File ? states.get(file)?.status : undefined,
  );
  if (statuses.includes("uploading")) return messages.fileUploadPending;
  if (statuses.includes("failed")) return messages.fileUploadNotSent;
  return undefined;
}

/** Os `File` guardados no valor de um campo. */
function filesIn(value: unknown): File[] {
  return Array.isArray(value)
    ? value.filter((file: unknown): file is File => file instanceof File)
    : [];
}

/**
 * O envio dos arquivos do formulário, no controller: vive enquanto o
 * formulário vive, não enquanto o campo está montado. O resultado de um
 * envio chega aqui mesmo com o campo desmontado, e o campo que remonta lê o
 * estado real.
 *
 * O estado é de cada `File`, não do caminho do campo: o arquivo que muda de
 * caminho (o item de baixo da seção repetível que sobe quando o de cima sai)
 * leva o envio junto, com o bloqueio e o progresso. O campo lê os estados dos
 * arquivos do próprio valor. O estado de arquivo que não está mais no valor
 * de nenhum campo (removido, substituído, `reset`, item que saiu) é
 * descartado, e o resultado tardio dele, ignorado.
 *
 * `blockFor` dá o erro do campo na validação; depois de um envio do
 * formulário, a mudança do bloqueio revalida os campos afetados (o erro
 * aparece e some sem esperar outro clique).
 */
export function useFormUploads(
  form: UseFormReturn<FieldValues>,
  messagesRef: RefObject<KitMessages>,
) {
  const store = useRef<UploadStates>(new Map());
  // Os caminhos de campo que já pediram o envio (`uploadsOf`): onde procurar
  // arquivo no valor, para bloquear e para descartar estado órfão.
  const names = useRef(new Set<string>());
  // O estado mora no `ref` (o resolver lê na hora); a versão só redesenha.
  const [, setVersion] = useState(0);

  const update = useCallback(
    (change: (states: Map<File, FileUploadState>) => boolean) => {
      const states = new Map(store.current);
      if (!change(states)) return;
      const values = form.getValues();
      const messages = messagesRef.current;
      const affected = [...names.current].filter(
        (name) =>
          uploadBlock(store.current, get(values, name), messages) !==
          uploadBlock(states, get(values, name), messages),
      );
      store.current = states;
      setVersion((version) => version + 1);
      if (affected.length > 0 && form.formState.isSubmitted) void form.trigger(affected);
    },
    [form, messagesRef],
  );

  const start = useCallback(
    (file: File, upload: FileUpload) => {
      update((states) => {
        states.set(file, { status: "uploading", ratio: 0 });
        return true;
      });
      // Só o envio em andamento recebe progresso; o resultado vale para o
      // arquivo que ainda está no mapa (o descartado sai e não volta).
      const progress = (ratio: number) => {
        if (!Number.isFinite(ratio)) {
          throw new Error(
            `O upload de "${file.name}" informou um progresso que não é número: ${ratio}.`,
          );
        }
        update((states) => {
          if (states.get(file)?.status !== "uploading") return false;
          states.set(file, { status: "uploading", ratio: Math.min(1, Math.max(0, ratio)) });
          return true;
        });
      };
      const finish = (state: FileUploadState) =>
        update((states) => {
          if (states.get(file)?.status !== "uploading") return false;
          states.set(file, state);
          return true;
        });
      // `upload` que lança antes de devolver a promessa também é falha.
      let sending: Promise<void>;
      try {
        sending = upload(file, progress);
      } catch (error) {
        sending = Promise.reject(error);
      }
      sending.then(
        () => finish({ status: "done" }),
        () => finish({ status: "failed" }),
      );
    },
    [update],
  );

  // Descarta o estado dos arquivos que não estão no valor de nenhum campo.
  // `files` é a lista que o campo acabou de ver (o valor dele agora).
  const keepOnly = useCallback(
    (files: readonly File[]) =>
      update((states) => {
        const values = form.getValues();
        const kept = new Set<File>(files);
        for (const name of names.current) {
          for (const file of filesIn(get(values, name))) kept.add(file);
        }
        let changed = false;
        for (const file of states.keys()) {
          if (!kept.has(file)) {
            states.delete(file);
            changed = true;
          }
        }
        return changed;
      }),
    [form, update],
  );

  /** O bloqueio do campo para os valores dados (o resolver passa os dele). */
  const blockFor = useCallback(
    (name: string, values: FieldValues) =>
      uploadBlock(store.current, get(values, name), messagesRef.current),
    [messagesRef],
  );

  /** O envio de um campo, como o renderizador recebe. */
  const uploadsOf = (name: string): FieldUploads => {
    names.current.add(name);
    return { states: store.current, start, keepOnly };
  };

  return { names: () => [...names.current], blockFor, uploadsOf };
}
