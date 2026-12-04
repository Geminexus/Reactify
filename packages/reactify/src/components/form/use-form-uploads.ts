import { useCallback, useRef, type RefObject } from "react";
import { get, type FieldValues, type UseFormReturn } from "react-hook-form";

import type { FieldUploads } from "./field-types";
import type { KitMessages } from "../../lib/messages";
import { useUploadStore, type UploadStates } from "./use-upload-store";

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
  // Os caminhos de campo que já pediram o envio (`uploadsOf`): onde procurar
  // arquivo no valor, para bloquear e para descartar estado órfão.
  const names = useRef(new Set<string>());

  // Os arquivos que estão no valor de algum campo de envio.
  const retained = useCallback(() => {
    const values = form.getValues();
    return [...names.current].flatMap((name) => filesIn(get(values, name)));
  }, [form]);

  // O bloqueio mudou para algum campo: depois de um envio do formulário,
  // revalida os afetados.
  const onChange = useCallback(
    (previous: UploadStates, next: UploadStates) => {
      const values = form.getValues();
      const messages = messagesRef.current;
      const affected = [...names.current].filter(
        (name) =>
          uploadBlock(previous, get(values, name), messages) !==
          uploadBlock(next, get(values, name), messages),
      );
      if (affected.length > 0 && form.formState.isSubmitted) void form.trigger(affected);
    },
    [form, messagesRef],
  );

  const { states, current, start, keepOnly } = useUploadStore({ retained, onChange });

  /** O bloqueio do campo para os valores dados (o resolver passa os dele). */
  const blockFor = useCallback(
    (name: string, values: FieldValues) =>
      uploadBlock(current(), get(values, name), messagesRef.current),
    [current, messagesRef],
  );

  /**
   * O envio de um campo, como o renderizador recebe. Muda de identidade só
   * quando o estado dos envios muda (o `controller` fica estável na digitação).
   */
  const uploadsOf = useCallback(
    (name: string): FieldUploads => {
      names.current.add(name);
      return { states, start, keepOnly };
    },
    [states, start, keepOnly],
  );

  return { names: () => [...names.current], blockFor, uploadsOf };
}
