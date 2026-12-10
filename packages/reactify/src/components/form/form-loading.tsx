import { useEffect, useRef, useState } from "react";

import { Button } from "../actions/button/button";
import { Alert, type AlertProps } from "../feedback/alert/alert";
import { Skeleton } from "../feedback/skeleton/skeleton";
import type { FormController } from "./use-form-controller";
import { mergeSlotProps, type SlotProps } from "../../lib/customization";
import { useKit } from "../../lib/kit-provider";
import { cn } from "../../lib/utils";
import type { FormBuilderSlotProps } from "./form-builder";

/** A carga dos valores iniciais: carregando, pronta ou com erro. */
export type LoadState = "loading" | "ready" | "error";

interface DefaultsLoaderOptions {
  /**
   * Cada valor novo começa uma carga: volta à base do `defaultValues` e, com
   * `loadDefaults`, busca os valores. `0` não carrega nada (o `FormDialog`
   * fechado, o `FormBuilder` sem `loadDefaults`).
   */
  session: number;
  controller: FormController;
  defaultValues?: object;
  loadDefaults?: () => Promise<object>;
}

/**
 * A carga do `loadDefaults`, a mesma no `FormBuilder` e no `FormDialog`: a
 * base do `defaultValues` entra já, e o que chega vai por cima dela como a
 * nova base (`controller.resetTo`), sem contar como alteração. A falha fica
 * em `"error"` até o `retry`. A config lida é a mais recente, sem começar
 * outra carga a cada render; a resposta de uma carga substituída é ignorada.
 */
export function useDefaultsLoader({
  session,
  controller,
  defaultValues,
  loadDefaults,
}: DefaultsLoaderOptions) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>("ready");
  // A sessão nova já desenha o esqueleto no mesmo render, sem piscar o formulário.
  const [seenSession, setSeenSession] = useState(0);
  if (seenSession !== session) {
    setSeenSession(session);
    setState(session > 0 && loadDefaults ? "loading" : "ready");
  }

  const latest = useRef({ defaultValues, loadDefaults, resetTo: controller.resetTo });
  useEffect(() => {
    latest.current = { defaultValues, loadDefaults, resetTo: controller.resetTo };
  });

  useEffect(() => {
    if (session === 0) return;
    const { defaultValues: initial, loadDefaults: loader, resetTo } = latest.current;
    resetTo(initial);
    if (!loader) return;
    let current = true;
    loader().then(
      (loaded) => {
        if (!current) return;
        // Valor que veio do servidor não conta como alteração.
        latest.current.resetTo({ ...initial, ...loaded });
        setState("ready");
      },
      () => current && setState("error"),
    );
    return () => {
      current = false;
    };
  }, [session, attempt]);

  const retry = () => {
    setState("loading");
    setAttempt((count) => count + 1);
  };
  return { state, retry };
}

/** A falha da carga, com "Tentar de novo". */
export function LoadError({
  onRetry,
  alertProps,
}: {
  onRetry: () => void;
  /** O `slotProps.loadErrorAlert` do formulário. */
  alertProps?: SlotProps<FormBuilderSlotProps>["loadErrorAlert"];
}) {
  const { messages } = useKit();
  return (
    <Alert
      {...mergeSlotProps<AlertProps>(alertProps)}
      tone="danger"
      title={messages.formLoadErrorTitle}
    >
      <div className="flex flex-col items-start gap-2">
        <span>{messages.formLoadErrorDescription}</span>
        <Button variant="outlined" color="neutral" onClick={onRetry}>
          {messages.retry}
        </Button>
      </div>
    </Alert>
  );
}

/** Esqueleto no formato de rótulo + campo; o `role="status"` anuncia a carga. */
export function LoadingFields({ className }: { className?: string }) {
  const { messages } = useKit();
  return (
    <div
      data-slot="form-builder-loading"
      role="status"
      aria-label={messages.loadingData}
      className={cn("flex flex-col gap-5", className)}
    >
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          {/* O esqueleto do campo segue a altura do campo na densidade da subárvore. */}
          <Skeleton className="h-(--density-field-height) w-full" />
        </div>
      ))}
    </div>
  );
}
