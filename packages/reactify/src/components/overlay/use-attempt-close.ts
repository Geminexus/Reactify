import { useRef } from "react";

/** Detalhe do evento de mudança de abertura do Base UI que o guard usa. */
interface CloseEventDetails {
  cancel: () => void;
}

/**
 * Guard de fechamento: toda via de fechar (Esc, clique fora, botão, arrastar o
 * bottom-sheet) passa por `onOpenChange(false, details)`. Com `onAttemptClose`,
 * o fechamento é cancelado na hora e só segue se a resposta (síncrona ou
 * assíncrona) for `true`. Enquanto uma resposta está pendente, novas tentativas
 * são ignoradas (Esc duplo não empilha confirmações); promessa rejeitada conta
 * como "manter aberto" e o erro vai para o console. Sem `onAttemptClose`,
 * repassa direto.
 */
export function useAttemptClose(
  onOpenChange: (open: boolean) => void,
  onAttemptClose?: () => boolean | Promise<boolean>,
) {
  const pending = useRef(false);

  return (next: boolean, details: CloseEventDetails) => {
    if (next || !onAttemptClose) {
      onOpenChange(next);
      return;
    }
    // O Base UI decide de forma síncrona; a resposta async chega depois e
    // fecha pelo estado controlado.
    details.cancel();
    if (pending.current) return;
    pending.current = true;
    void (async () => {
      try {
        if (await onAttemptClose()) onOpenChange(false);
      } catch (error) {
        // Falha ao decidir: a escolha segura é manter aberto, sem esconder o erro.
        console.error("onAttemptClose falhou; o diálogo continua aberto.", error);
      } finally {
        pending.current = false;
      }
    })();
  };
}
