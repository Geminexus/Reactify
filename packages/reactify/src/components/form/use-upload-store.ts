import { useCallback, useRef, useState } from "react";

import type { FileUpload, FileUploadState } from "./field-types";

export type UploadStates = ReadonlyMap<File, FileUploadState>;

interface UploadStoreOptions {
  /**
   * Os arquivos que o dono do estado ainda quer guardar além dos que o campo
   * acabou de ver (o formulário lê o valor dos outros campos). Estável
   * (`useCallback`), porque entra nas dependências de `keepOnly`.
   */
  retained?: () => Iterable<File>;
  /**
   * Chamado depois de cada mudança de estado, com o mapa de antes e o de
   * depois (o formulário revalida os campos que o bloqueio afetou). Estável.
   */
  onChange?: (previous: UploadStates, next: UploadStates) => void;
}

/**
 * O núcleo do envio de arquivos: o estado de cada `File` (início, progresso
 * de 0 a 1, fim) e a versão que redesenha. O estado mora no `ref` (quem
 * valida lê na hora); a versão só avisa o React.
 *
 * Só o envio em andamento recebe progresso; o resultado vale para o arquivo
 * que ainda está no mapa (o descartado por `keepOnly` sai e não volta).
 */
export function useUploadStore({ retained, onChange }: UploadStoreOptions = {}) {
  const store = useRef<UploadStates>(new Map());
  const [, setVersion] = useState(0);

  const update = useCallback(
    (change: (states: Map<File, FileUploadState>) => boolean) => {
      const states = new Map(store.current);
      if (!change(states)) return;
      const previous = store.current;
      store.current = states;
      setVersion((version) => version + 1);
      onChange?.(previous, states);
    },
    [onChange],
  );

  const start = useCallback(
    (file: File, upload: FileUpload) => {
      update((states) => {
        states.set(file, { status: "uploading", ratio: 0 });
        return true;
      });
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

  // Descarta o estado dos arquivos que `files` e `retained` não guardam.
  const keepOnly = useCallback(
    (files: readonly File[]) =>
      update((states) => {
        const kept = new Set<File>(files);
        for (const file of retained?.() ?? []) kept.add(file);
        let changed = false;
        for (const file of states.keys()) {
          if (!kept.has(file)) {
            states.delete(file);
            changed = true;
          }
        }
        return changed;
      }),
    [retained, update],
  );

  const current = useCallback(() => store.current, []);

  return { states: store.current, current, start, keepOnly };
}
