import { useCallback, useLayoutEffect, useRef, useState } from "react";

import type { DeferredViewProps } from "../../lib/deferred-view";
import { FormDialog } from "./form-dialog";
import type { FormDialogRequest } from "./open-form-dialog";

interface Shown {
  request: FormDialogRequest;
  /** Um por abertura: o formulário seguinte remonta, sem herdar valores. */
  key: number;
  open: boolean;
}

/**
 * O diálogo do `openFormDialog()`, baixado sob demanda. Um pedido por vez: o
 * novo, com um aberto, cancela o anterior (resolve `undefined`) e toma o
 * lugar, como uma navegação.
 *
 * @internal
 */
export function OpenFormDialogView({ connect }: DeferredViewProps<FormDialogRequest>) {
  const [shown, setShown] = useState<Shown | null>(null);
  // Os valores do envio que deu certo: a promessa resolve com eles ao fechar.
  const submitted = useRef<{ key: number; values: unknown } | null>(null);
  const settled = useRef<number | null>(null);

  const open = useCallback((request: FormDialogRequest) => {
    setShown((current) => {
      if (current && settled.current !== current.key) {
        settled.current = current.key;
        current.request.resolve(undefined);
      }
      return { request, key: (current?.key ?? 0) + 1, open: true };
    });
  }, []);
  useLayoutEffect(() => {
    connect(open);
    return () => connect(null);
  }, [connect, open]);
  // Host desmontado com o diálogo aberto: quem aguarda recebe o cancelar.
  const latest = useRef(shown);
  latest.current = shown;
  useLayoutEffect(
    () => () => {
      const current = latest.current;
      if (current && settled.current !== current.key) current.request.resolve(undefined);
    },
    [],
  );

  if (!shown) return null;
  const { request, key } = shown;
  const { onSubmit, ...options } = request.options;
  const settle = () => {
    if (settled.current === key) return;
    settled.current = key;
    request.resolve(submitted.current?.key === key ? submitted.current.values : undefined);
  };
  return (
    <FormDialog
      key={key}
      {...options}
      open={shown.open}
      onSubmit={async (values) => {
        await onSubmit?.(values);
        submitted.current = { key, values };
      }}
      onOpenChange={(next) => {
        if (next) return;
        setShown((current) => (current?.key === key ? { ...current, open: false } : current));
        settle();
      }}
      // Fechado, as props ficam até a saída terminar, para a animação de fechar.
      onOpenChangeComplete={(isOpen: boolean) => {
        if (!isOpen) setShown((current) => (current?.key === key ? null : current));
      }}
    />
  );
}
