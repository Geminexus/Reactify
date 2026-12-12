// Peças internas do `Dialog` (fora do `src/index.ts`): o formulário do
// `onSubmit`, o aviso de recusa, o ciclo de abrir e fechar e os avisos de dev.
import {
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import type { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";

import { matchesMobile } from "../../../hooks/use-mobile";
import type { KitBreakpoint } from "../../../lib/breakpoints";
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

export type ChangeReason =
  DialogPrimitive.Root.ChangeEventReason | DrawerPrimitive.Root.ChangeEventReason;

export interface ChangeDetails {
  reason: ChangeReason;
  cancel: () => void;
}

/** Vias de fechar sem botão: o `persistent` recusa todas elas. */
const implicitCloseReasons: ReadonlySet<ChangeReason> = new Set<ChangeReason>([
  "escape-key",
  "outside-press",
  "close-watcher",
  "swipe",
]);

/**
 * Vias que o `confirmOnClose` intercepta: as implícitas e o X (`close-press`),
 * que para a pessoa também é "fechar sem o Cancelar". A alça do sheet fecha
 * por `imperative-action` e pergunta antes de chamá-la (`dismissFromHandle`).
 */
const confirmedCloseReasons: ReadonlySet<ChangeReason> = new Set<ChangeReason>([
  ...implicitCloseReasons,
  "close-press",
]);

/** As props do popup: as nativas do app, com o aviso de recusa e o `aria-busy`. */
export type DialogPopupProps = ReturnType<typeof withRefusalProps> & {
  "aria-busy"?: boolean;
};

interface DialogOpenOptions {
  open: boolean;
  setOpen: (open: boolean) => void;
  mobileBreakpoint: KitBreakpoint;
  persistent: boolean;
  loading: boolean;
  confirmOnClose: NonNullable<DialogProps["confirmOnClose"]>;
  /** O `maximized` do app (controlado), o `defaultMaximized` e o aviso. */
  maximizedValue: boolean | undefined;
  defaultMaximized: boolean;
  onMaximizedChange: ((maximized: boolean) => void) | undefined;
}

/**
 * O ciclo de abrir e fechar do `Dialog`: a forma (sheet ou caixa) decidida ao
 * abrir, o maximizar do sheet, as recusas (`persistent`, `loading`) e o
 * "Descartar alterações?" (`confirmOnClose`).
 */
export function useDialogOpen({
  open,
  setOpen,
  mobileBreakpoint,
  persistent,
  loading,
  confirmOnClose,
  maximizedValue,
  defaultMaximized,
  onMaximizedChange,
}: DialogOpenOptions) {
  const [isMobile, setIsMobile] = useState(() => matchesMobile(mobileBreakpoint));
  const [wasOpen, setWasOpen] = useState(open);
  // O par à mão, não o `useControllableState`: a cada abertura o sheet volta
  // ao `defaultMaximized`, e essa volta não avisa o app (seria um aviso
  // durante o render). Controlado, o valor é sempre o do app.
  const [ownMaximized, setOwnMaximized] = useState(defaultMaximized);
  const maximized = maximizedValue ?? ownMaximized;
  const setMaximized = (update: boolean | ((current: boolean) => boolean)) => {
    const next = typeof update === "function" ? update(maximized) : update;
    if (next === maximized) return;
    if (maximizedValue === undefined) setOwnMaximized(next);
    onMaximizedChange?.(next);
  };
  const [expanding, setExpanding] = useState(false);
  const refusal = useRefusal();
  const [confirming, setConfirming] = useState(false);
  const actionsRef = useRef<DrawerPrimitive.Root.Actions | null>(null);

  // Ajuste de estado durante o render: o modo só é relido na abertura, e o
  // sheet sempre abre na altura do conteúdo. Ao fechar, tudo permanece, então
  // a animação de saída termina na mesma forma.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setIsMobile(matchesMobile(mobileBreakpoint));
      setOwnMaximized(defaultMaximized);
      setExpanding(false);
      // Recusas de uma abertura anterior não pulsam de novo na entrada.
      refusal.reset();
      setConfirming(false);
    }
  }

  const { refuse } = refusal;
  const asksBeforeClose = () =>
    typeof confirmOnClose === "function" ? confirmOnClose() : confirmOnClose;

  const handleOpenChange = (next: boolean, details: ChangeDetails) => {
    // Ocupado, nenhuma via do Base UI fecha; o `persistent` recusa as implícitas.
    if (!next && (loading || (persistent && implicitCloseReasons.has(details.reason)))) {
      details.cancel();
      refuse();
      return;
    }
    if (!next && confirmedCloseReasons.has(details.reason) && asksBeforeClose()) {
      details.cancel();
      setConfirming(true);
      return;
    }
    setOpen(next);
  };

  // Devolve se o sheet de fato começou a fechar: recusado ou perguntando, a
  // alça devolve o sheet para onde estava.
  const dismissFromHandle = (): boolean => {
    if (persistent || loading) refuse();
    else if (asksBeforeClose()) setConfirming(true);
    else if (actionsRef.current) {
      actionsRef.current.close();
      return true;
    }
    return false;
  };

  return {
    isMobile,
    maximized,
    setMaximized,
    expanding,
    setExpanding,
    refusal,
    confirming,
    setConfirming,
    actionsRef,
    handleOpenChange,
    dismissFromHandle,
  };
}
