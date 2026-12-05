// Peças internas do `Dialog` (fora do `src/index.ts`): o formulário do
// `onSubmit`, o aviso de recusa, a ligação do `ref` e os avisos de dev.
import {
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";

import { hasContent } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { cn } from "../../../lib/utils";
import type { DialogControls, DialogProps } from "./dialog";

/**
 * Com `onSubmit`, corpo e rodapé ficam num `<form>` sem caixa própria
 * (`contents`): o layout da caixa e do sheet não muda. O kit impede o envio
 * nativo (a página não recarrega) antes de chamar o app. Com `loading`, o
 * envio é ignorado (o Enter num campo não reenvia).
 */
export function DialogForm({
  onSubmit,
  loading,
  controls,
  children,
}: {
  onSubmit: DialogProps["onSubmit"];
  loading: boolean;
  controls: DialogControls;
  children: ReactNode;
}) {
  if (!onSubmit) return children;
  return (
    <form
      data-slot="dialog-form"
      className="contents"
      onSubmit={(event) => {
        // O `submit` do React atravessa portais: o de um diálogo aberto de
        // dentro do corpo chega aqui também, e não é deste formulário.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (loading) return;
        onSubmit(event, controls);
      }}
    >
      {children}
    </form>
  );
}

/**
 * Aviso de que a tentativa de fechar foi recusada (`persistent`, `loading`).
 *
 * Com movimento, o popup pulsa: `motion-pulse` e `motion-pulse-again`
 * alternam pela paridade das recusas, e trocar o nome da animação a faz
 * recomeçar. Com movimento reduzido não há pulso; o popup ganha
 * `data-refused`, que reforça o anel por dentro (pista sem deslocamento; o
 * anel interno não some no sheet maximizado nem em tela cheia), e a marca sai
 * na próxima entrada de ponteiro ou tecla dentro dele. O Esc não a tira: ele
 * é a própria tentativa.
 */
export function useRefusal() {
  const [refusals, setRefusals] = useState(0);
  const [refused, setRefused] = useState(false);
  const clear = () => {
    if (refused) setRefused(false);
  };
  return {
    refuse: () => {
      setRefusals((count) => count + 1);
      setRefused(true);
    },
    reset: () => {
      setRefusals(0);
      setRefused(false);
    },
    className: cn(
      refusals > 0 && (refusals % 2 === 1 ? "motion-pulse" : "motion-pulse-again"),
      "motion-reduce:data-refused:inset-ring-2 motion-reduce:data-refused:inset-ring-foreground/40",
    ),
    popupProps: {
      "data-refused": refused ? "" : undefined,
      onPointerDownCapture: clear,
      onKeyDownCapture: (event: KeyboardEvent) => {
        if (event.key !== "Escape") clear();
      },
    },
  };
}

/**
 * As props nativas do app no popup, com os ouvintes do aviso de recusa: os
 * dois `*Capture` rodam o do kit e depois o do app, sem um apagar o outro.
 */
export function withRefusalProps(
  popupRest: Omit<ComponentProps<"div">, "ref">,
  refusalProps: ReturnType<typeof useRefusal>["popupProps"],
) {
  return {
    ...popupRest,
    ...refusalProps,
    onPointerDownCapture: (event: PointerEvent<HTMLDivElement>) => {
      refusalProps.onPointerDownCapture();
      popupRest.onPointerDownCapture?.(event);
    },
    onKeyDownCapture: (event: KeyboardEvent<HTMLDivElement>) => {
      refusalProps.onKeyDownCapture(event);
      popupRest.onKeyDownCapture?.(event);
    },
  };
}

/** Liga o nó do popup ao `ref` do app, em objeto ou função. */
export function assignRef(ref: Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

/** Os avisos de dev do uso que deixa a pessoa sem saída (Regra 5). */
export function warnInvalidUse({
  open,
  defaultOpen,
  trigger,
  closable,
  persistent,
  actions,
}: Pick<DialogProps, "open" | "defaultOpen" | "trigger" | "closable" | "persistent" | "actions">) {
  if (open === undefined && defaultOpen === undefined && !trigger) {
    warnOnce(
      "Dialog: sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre. Passe `trigger={<Button>...</Button>}` (ou `open` com `onOpenChange`).",
    );
  }
  // Ações em função contam como presentes: elas recebem o `close()`.
  const hasActions = typeof actions === "function" || hasContent(actions);
  if (closable === false && persistent && !hasActions) {
    warnOnce(
      "Dialog: `closable={false}` com `persistent` e sem `actions` prende a pessoa no diálogo: nenhuma via fecha. Passe `actions` com um botão que chame `close()` (ou tire um dos dois).",
    );
  }
}
