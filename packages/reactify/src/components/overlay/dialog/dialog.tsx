import {
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import type { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { tabbable } from "tabbable";

import { Button } from "../../actions/button/button";
import {
  Dialog as DialogRoot,
  DialogClose,
  DialogContent as DialogPopup,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../primitives/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "../../../primitives/drawer";
import { matchesMobile } from "../../../hooks/use-mobile";
import { hasContent, type ClassNames } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { withOpenOnClick, type TriggerElement } from "../../../lib/trigger";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
// Import circular (dialog → confirmation → dialog): seguro porque
// `Confirmation` só é lida no render; nunca no topo do módulo.
import { Confirmation } from "./confirmation";

export type DialogSize = "sm" | "md" | "lg";

/** O que o conteúdo em função recebe para agir no diálogo. */
export interface DialogControls {
  /**
   * Fecha o diálogo. É um fechar explícito, como o Cancelar: não passa pelo
   * `confirmOnClose`.
   */
  close: () => void;
}

/** Conteúdo do diálogo: um nó, ou uma função que recebe os `DialogControls`. */
type DialogContent = ReactNode | ((controls: DialogControls) => ReactNode);

export interface DialogProps extends Omit<
  ComponentProps<"div">,
  "title" | "children" | "className" | "role" | "onSubmit"
> {
  /** Diálogo aberto (controlado). Sem ele, o diálogo guarda o próprio estado. */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (ativador, X, Esc, clique fora, gesto, arrastar o sheet, `close()`). */
  onOpenChange?: (open: boolean) => void;
  /** Chamado quando a animação de abrir ou de fechar termina (depois da saída, ao fechar). */
  onOpenChangeComplete?: (open: boolean) => void;
  /**
   * Elemento que abre o diálogo (um `Button`): o `onClick` dele roda antes e,
   * com `preventDefault`, o diálogo não abre; o foco volta a ele ao fechar.
   * Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre.
   */
  trigger?: TriggerElement;
  /**
   * Título; o texto dele é o nome acessível do diálogo. Aceita nó (um número
   * em negrito, um link): o nome vem do texto que ele desenha.
   */
  title: ReactNode;
  /**
   * Frase de apoio sob o título, ligada ao diálogo como descrição acessível.
   * Aceita nó, como o `title`.
   */
  description?: ReactNode;
  /**
   * Corpo do diálogo, entre o cabeçalho e o rodapé; rola por dentro quando não
   * cabe. Em função, recebe `{ close }`.
   */
  children?: DialogContent;
  /**
   * Ações do rodapé; o botão principal é o último. Em função, recebe
   * `{ close }`: `actions={({ close }) => <Button onClick={close}>Cancelar</Button>}`.
   */
  actions?: DialogContent;
  /**
   * Torna corpo e rodapé um `<form>`: Enter num campo ou um `type="submit"`
   * nas `actions` envia. O kit chama `event.preventDefault()` antes, então a
   * página não recarrega. O segundo argumento traz `{ close }`, para fechar
   * depois de salvar sem estado no app. Não use com outro `<form>` dentro
   * (como o do `FormDialog`): formulário aninhado é inválido.
   */
  onSubmit?: (event: FormEvent<HTMLFormElement>, controls: DialogControls) => void;
  /**
   * Mostra o X (Fechar) no canto. Padrão `true`. Com `false`, o diálogo fecha
   * pelas `actions`, Esc, clique fora e o gesto (esses, só sem `persistent`).
   */
  closable?: boolean;
  /**
   * Pergunta "Descartar alterações?" antes de fechar por Esc, clique fora, o
   * gesto "voltar" do sistema (`close-watcher`), arrastar o sheet ou a alça
   * para baixo e o X (Fechar). A função é lida na hora de fechar (o estado
   * sujo do formulário, por exemplo). O `close()` do conteúdo, ações que
   * fecham por conta própria e o fechar programático (`open` controlado) não
   * perguntam.
   */
  confirmOnClose?: boolean | (() => boolean);
  /** Largura máxima a partir de `sm`; não vale em tela cheia nem no sheet. */
  size?: DialogSize;
  /** Tela cheia em qualquer tamanho (`true`) ou só no celular (`"mobile"`). */
  fullscreen?: boolean | "mobile";
  /**
   * Forma no celular (abaixo de `md`): `"sheet"` é o bottom sheet com alça;
   * `"dialog"` mantém a caixa centrada.
   */
  mobile?: "sheet" | "dialog";
  /**
   * Nenhuma via implícita fecha: Esc, clique fora, o gesto "voltar" do
   * sistema (`close-watcher`), arrastar o sheet para baixo e arrastar a alça.
   * A cada tentativa o dialog pulsa para avisar (com movimento reduzido, o
   * anel do popup se reforça). Fecha só por um botão explícito (o Fechar ou
   * uma ação que chame `close()`). Com `confirmOnClose`, o Fechar ainda
   * pergunta antes. Com `closable={false}`, passe `actions` que fechem.
   */
  persistent?: boolean;
  /**
   * Trabalho em andamento (um envio): nenhuma via fecha nem pergunta. O X
   * fica desabilitado, e Esc, clique fora, o gesto e a alça pulsam como no
   * `persistent`. Só o `close()` e o fechar programático do app fecham.
   */
  loading?: boolean;
  /**
   * Papel do popup. `"alertdialog"` é das confirmações do próprio kit (o
   * `confirm()` e o "Descartar alterações?"); o padrão é `"dialog"`.
   */
  role?: "dialog" | "alertdialog";
  /**
   * Classes extras no popup (a caixa ou o sheet); vencem as do kit no merge.
   * A largura da caixa vem com `sm:` (`sm:max-w-md`): para trocá-la, use o
   * mesmo prefixo (`sm:max-w-xl`).
   */
  className?: string;
  /**
   * Classes por parte (`dialogParts`): `backdrop`, `header`, `title`,
   * `description`, `body`, `footer`, `close` e `handle` (só no sheet). A
   * parte que não aparece não recebe classe.
   */
  classNames?: ClassNames<DialogPart>;
}

/** As partes do Dialog que aceitam classe em `classNames`. */
export const dialogParts = [
  "backdrop",
  "header",
  "title",
  "description",
  "body",
  "footer",
  "close",
  "handle",
] as const;
export type DialogPart = (typeof dialogParts)[number];

type ChangeReason = DialogPrimitive.Root.ChangeEventReason | DrawerPrimitive.Root.ChangeEventReason;

interface ChangeDetails {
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

const sizeClass: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-2xl",
};

// O `--surface` repete o fundo da caixa (o do popover) para as peças fixas de
// dentro (cabeçalho e rodapé da DataTable, via `bg-surface`) cobrirem o que
// rola sem destoar, como no `Card`.
const surfaceClass = "[--surface:var(--popover)]";

/**
 * A caixa ocupa a viewport inteira, sem raio nem moldura. O topo e o fundo
 * descem para fora do entalhe e da barra de gestos (`safe-area-inset-*`), sem
 * nunca ficar abaixo do recuo de sempre da caixa.
 */
const fullscreenClass = [
  "top-0 left-0 h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 rounded-none ring-0 sm:max-w-none",
  "pt-[max(--spacing(6),env(safe-area-inset-top))] pb-[max(--spacing(6),env(safe-area-inset-bottom))]",
];

/**
 * Sheet maximizado: altura e teto viram a viewport inteira, o topo perde o
 * raio e desce para fora do entalhe da tela (`safe-area-inset-top`). Os dois
 * atributos no seletor vencem as variáveis do primitivo.
 *
 * O raio do topo e o teto (`max-height`) transicionam junto com a altura:
 * nada estala, nem o raio nem os 6rem do teto do compacto ao restaurar.
 * Maximizar anima os três na duração lenta (a distância é a maior do kit);
 * restaurar, na base. A saída e o arrasto do Base UI trocam a duração
 * inteira pelos seletores deles, mais específicos.
 *
 * Enquanto a alça arrasta (`data-sheet-dragging`), a altura segue o dedo sem
 * transição, e o deslocamento amortecido que o arrasto do Base UI aplicaria
 * ao subir fica zerado (`!` vence o estilo inline dele).
 */
const sheetClass = [
  surfaceClass,
  "transition-[transform,height,max-height,opacity,filter,border-radius]",
  "duration-[var(--duration-base),var(--sheet-resize-duration,var(--duration-base)),var(--sheet-resize-duration,var(--duration-base)),var(--duration-base),var(--duration-base),var(--sheet-resize-duration,var(--duration-base))]",
  "data-maximized:[--sheet-resize-duration:var(--duration-slow)]",
  "data-maximized:data-[swipe-axis=y]:[--drawer-content-height:100dvh]",
  "data-maximized:data-[swipe-axis=y]:[--drawer-content-max-height:100dvh]",
  "data-maximized:data-[swipe-direction=down]:rounded-t-none",
  "data-maximized:pt-[env(safe-area-inset-top)]",
  "data-sheet-dragging:duration-0 data-sheet-dragging:[--drawer-swipe-movement-y:0px]!",
];

/**
 * O primeiro elemento que recebe foco com Tab dentro de `container`, pela
 * mesma regra do navegador (lib `tabbable`): fica de fora o que tem
 * `tabindex="-1"`, como o input escondido do Radio do Base UI, e o que não
 * está visível. `full-native` mede a visibilidade com `checkVisibility`.
 */
function firstTabbable(container: Element | null): HTMLElement | undefined {
  if (!container) return undefined;
  return tabbable(container, { displayCheck: "full-native" })[0] as HTMLElement | undefined;
}

/**
 * Foco inicial do sheet: o primeiro campo do corpo, senão a primeira ação do
 * rodapé, senão o próprio sheet. A busca fica no corpo e no rodapé, então
 * nunca cai na alça nem no Fechar (ambos no topo). Aberto por toque, vai ao
 * sheet, para o teclado virtual não subir sozinho.
 */
function sheetInitialFocus(popup: HTMLElement | null, openType: string): HTMLElement | null {
  if (!popup || openType === "touch") return popup;
  return (
    firstTabbable(popup.querySelector('[data-slot="dialog-body"]')) ??
    firstTabbable(popup.querySelector('[data-slot="drawer-footer"]')) ??
    popup
  );
}

/**
 * Diálogo modal com título, descrição, corpo que rola e rodapé de ações.
 *
 * Abre pelo `trigger` sem estado no app (não controlado; `defaultOpen` começa
 * aberto) ou pelo par `open`/`onOpenChange` (controlado). `children` e
 * `actions` em função recebem `{ close }`, que fecha sem passar pelo
 * `confirmOnClose`. Com `onSubmit`, corpo e rodapé viram um `<form>`. Tela
 * cheia e rodapé do sheet respeitam a área segura do aparelho.
 *
 * No celular (abaixo de `md`) vira bottom sheet com alça (`mobile="sheet"`, o
 * padrão): arrastar a alça para cima maximiza; para baixo volta ao compacto
 * (se maximizado) ou fecha; tocar nela (ou Enter/Espaço) alterna maximizar.
 * `fullscreen` ocupa a tela inteira em qualquer tamanho, ou só no celular com
 * `"mobile"`; em tela cheia não há sheet.
 *
 * O modo é decidido uma vez, ao abrir (lido do store de cortes da tela na
 * hora, sem quadro extra), e fica até a próxima abertura: girar a tela ou redimensionar
 * com o diálogo aberto não troca a forma, então o que a pessoa digitou não se
 * perde. O gesto "voltar" do sistema (`close-watcher`, o voltar do Android)
 * segue o `persistent` e o `confirmOnClose` como o Esc; só a rota e o
 * histórico do navegador são da tela, porque o kit não conhece o router.
 *
 * Partes (`dialogParts`): `backdrop` (o fundo), `header`, `title`,
 * `description`, `body` (o corpo que rola), `footer` (o rodapé das ações),
 * `close` (o X, que vence o `className` dos padrões do `Button`) e `handle`
 * (a alça do sheet). O popup segue no `className`. Na chave `Dialog` do
 * `KitProvider.defaults` e do `KitDefaults`, `size`, `mobile`, `fullscreen` e
 * `closable` valem quando a instância não os passa, e `className` e `classNames` somam
 * às da instância; valem também no `FormDialog` e nas confirmações do kit
 * (o `confirm()` e o "Descartar alterações?"), que são diálogos do kit.
 *
 * O "Descartar alterações?" é a `Confirmation` do kit (`kind="discard"`):
 * texto, ícone e botões se customizam pela chave `Confirmation` dos padrões.
 * Para customizá-lo só num diálogo, envolva esse `Dialog` num `KitDefaults`
 * com a chave `Confirmation`; o Dialog não tem prop para isso.
 *
 * @example
 * <Dialog trigger={<Button>Renomear projeto</Button>} title="Renomear projeto">
 *   <TextField label="Nome" />
 * </Dialog>
 */
export function Dialog(allProps: DialogProps) {
  const {
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    onOpenChangeComplete,
    trigger,
    title,
    description,
    children,
    actions,
    onSubmit,
    closable = true,
    confirmOnClose = false,
    size = "md",
    fullscreen = false,
    mobile = "sheet",
    persistent = false,
    loading = false,
    role = "dialog",
    className,
    classNames,
    ref,
    ...popupRest
  } = useKitDefaults("Dialog", allProps);
  warnInvalidUse({ open: givenOpen, defaultOpen, trigger, closable, persistent, actions });
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "Dialog.open",
  });
  const { mobileBreakpoint } = useKit().display;
  const [isMobile, setIsMobile] = useState(() => matchesMobile(mobileBreakpoint));
  const [wasOpen, setWasOpen] = useState(open);
  const [maximized, setMaximized] = useState(false);
  const refusal = useRefusal();
  const [confirming, setConfirming] = useState(false);
  const rootActions = useRef<DrawerPrimitive.Root.Actions | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Ajuste de estado durante o render: o modo só é relido na abertura, e o
  // sheet sempre abre na altura do conteúdo. Ao fechar, tudo permanece, então
  // a animação de saída termina na mesma forma.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setIsMobile(matchesMobile(mobileBreakpoint));
      setMaximized(false);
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

  const dismissFromHandle = () => {
    if (persistent || loading) refuse();
    else if (asksBeforeClose()) setConfirming(true);
    else rootActions.current?.close();
  };

  // Fechar explícito: não pergunta, como o Cancelar.
  const controls: DialogControls = { close: () => setOpen(false) };
  const body = typeof children === "function" ? children(controls) : children;
  const footer = typeof actions === "function" ? actions(controls) : actions;
  const withForm = (content: ReactNode) => (
    <DialogForm onSubmit={onSubmit} controls={controls}>
      {content}
    </DialogForm>
  );

  // Só existe com `confirmOnClose`: a confirmação não tem, então não se repete.
  const discardConfirmation = confirmOnClose !== false && (
    <DiscardConfirmation
      open={confirming}
      onOpenChange={setConfirming}
      onDiscard={() => {
        setConfirming(false);
        setOpen(false);
      }}
    />
  );

  const isFullscreen = fullscreen === true || (fullscreen === "mobile" && isMobile);
  const popupProps = {
    ...withRefusalProps(popupRest, refusal.popupProps),
    "aria-busy": loading || undefined,
  };
  const triggerElement = trigger && withOpenOnClick(trigger, () => setOpen(true));

  if (isMobile && mobile === "sheet" && !isFullscreen) {
    return (
      <>
        {triggerElement}
        <Drawer
          open={open}
          onOpenChange={handleOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          actionsRef={rootActions}
        >
          <DrawerContent
            role={role}
            data-maximized={maximized ? "" : undefined}
            {...popupProps}
            ref={(node: HTMLDivElement | null) => {
              sheetRef.current = node;
              assignRef(ref, node);
            }}
            initialFocus={(openType) => sheetInitialFocus(sheetRef.current, openType)}
            className={cn(sheetClass, refusal.className, className)}
            classNames={{ backdrop: classNames?.backdrop }}
          >
            {/* A alça vem primeiro no DOM, como na tela: a ordem de leitura e
              de Tab é a visual. O foco inicial não cai nela (`initialFocus`). */}
            <SheetHandle
              maximized={maximized}
              onToggle={() => setMaximized((current) => !current)}
              onMaximize={() => setMaximized(true)}
              onRestore={() => setMaximized(false)}
              onDismiss={dismissFromHandle}
              className={classNames?.handle}
            />
            <SheetHeader
              title={title}
              description={description}
              closable={closable}
              loading={loading}
              classNames={classNames}
            />
            {withForm(
              <>
                <div
                  data-slot="dialog-body"
                  className={cn("min-h-0 flex-1 overflow-y-auto px-4 py-2", classNames?.body)}
                >
                  {body}
                </div>
                {footer && (
                  <DrawerFooter className={cn("pt-2", classNames?.footer)}>{footer}</DrawerFooter>
                )}
              </>,
            )}
            {discardConfirmation}
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  // O recuo lateral sai da caixa e vai para cada faixa: o corpo ocupa a
  // largura inteira, então a barra de rolagem fica na borda do diálogo, e o
  // recuo, dentro do que rola, absorve o que vaza de leve do conteúdo (anel de
  // foco, área de toque) sem abrir rolagem horizontal. O `py-1` do corpo faz o
  // mesmo no topo e no fundo: o anel de 3px de um campo na borda não é cortado.
  return (
    <>
      {triggerElement}
      <DialogRoot
        open={open}
        onOpenChange={handleOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
      >
        <DialogPopup
          role={role}
          showCloseButton={false}
          data-fullscreen={isFullscreen ? "" : undefined}
          {...popupProps}
          ref={ref}
          className={cn(
            "grid-rows-[auto_minmax(0,1fr)_auto] px-0",
            surfaceClass,
            isFullscreen ? fullscreenClass : ["max-h-[85dvh]", sizeClass[size]],
            refusal.className,
            className,
          )}
          classNames={{ backdrop: classNames?.backdrop }}
        >
          {/* Sem o X, o título usa a largura que ele reservava. */}
          <DialogHeader className={cn(closable ? "pr-16" : "pr-6", "pl-6", classNames?.header)}>
            <DialogTitle className={cn("text-title leading-snug text-balance", classNames?.title)}>
              {title}
            </DialogTitle>
            {hasContent(description) && (
              <DialogDescription className={classNames?.description}>
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
          {withForm(
            <>
              <div
                data-slot="dialog-body"
                className={cn("min-h-0 overflow-y-auto px-6 py-1", classNames?.body)}
              >
                {body}
              </div>
              {footer && (
                // Quebra a linha quando os rótulos não cabem (rótulo longo ou
                // alongado por slot), em vez de vazar da caixa.
                <DialogFooter className={cn("px-6 sm:flex-wrap", classNames?.footer)}>
                  {footer}
                </DialogFooter>
              )}
            </>,
          )}
          {/* O X é daqui (não o do primitivo): o `loading` o desabilita. */}
          {closable && <CloseButton disabled={loading} className={classNames?.close} />}
          {discardConfirmation}
        </DialogPopup>
      </DialogRoot>
    </>
  );
}

/**
 * Com `onSubmit`, corpo e rodapé ficam num `<form>` sem caixa própria
 * (`contents`): o layout da caixa e do sheet não muda. O kit impede o envio
 * nativo (a página não recarrega) antes de chamar o app.
 */
function DialogForm({
  onSubmit,
  controls,
  children,
}: {
  onSubmit: DialogProps["onSubmit"];
  controls: DialogControls;
  children: ReactNode;
}) {
  if (!onSubmit) return children;
  return (
    <form
      data-slot="dialog-form"
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(event, controls);
      }}
    >
      {children}
    </form>
  );
}

/**
 * As props nativas do app no popup, com os ouvintes do aviso de recusa: os
 * dois `*Capture` rodam o do kit e depois o do app, sem um apagar o outro.
 */
function withRefusalProps(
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
function assignRef(ref: Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

/** Os avisos de dev do uso que deixa a pessoa sem saída (Regra 5). */
function warnInvalidUse({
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
  if (closable === false && persistent && actions === undefined) {
    warnOnce(
      "Dialog: `closable={false}` com `persistent` e sem `actions` prende a pessoa no diálogo: nenhuma via fecha. Passe `actions` com um botão que chame `close()` (ou tire um dos dois).",
    );
  }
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
function useRefusal() {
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

interface SheetHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  closable: boolean;
  loading: boolean;
  classNames?: ClassNames<DialogPart>;
}

/** Cabeçalho do sheet: título, descrição e o X no canto (com `closable`). */
function SheetHeader({ title, description, closable, loading, classNames }: SheetHeaderProps) {
  return (
    <DrawerHeader
      className={cn("relative pb-2 text-left", closable && "pr-14", classNames?.header)}
    >
      {/* O cabeçalho do primitivo centraliza no eixo vertical; o título fica
          à esquerda, como a descrição. */}
      <DrawerTitle
        className={cn("text-left text-title leading-snug text-balance", classNames?.title)}
      >
        {title}
      </DrawerTitle>
      {hasContent(description) && (
        <DrawerDescription className={cn("text-left", classNames?.description)}>
          {description}
        </DrawerDescription>
      )}
      {closable && <CloseButton sheet disabled={loading} className={classNames?.close} />}
    </DrawerHeader>
  );
}

/**
 * O X (Fechar) do canto, no sheet ou na caixa; desabilitado no `loading`. O
 * `className` vai ao `Button` como classe da instância: vence o `className`
 * dos padrões do `Button` no conflito.
 */
function CloseButton({
  sheet = false,
  disabled,
  className,
}: {
  sheet?: boolean;
  disabled: boolean;
  className?: string;
}) {
  const { messages, icons } = useKit();
  const Close = sheet ? DrawerClose : DialogClose;
  return (
    <Close
      disabled={disabled}
      render={
        <Button
          variant="text"
          color="neutral"
          size="icon"
          aria-label={messages.close}
          className={cn("absolute", sheet ? "top-2 right-2" : "top-3 right-3", className)}
        />
      }
    >
      {icons.close}
    </Close>
  );
}

interface DiscardConfirmationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDiscard: () => void;
}

/**
 * "Descartar alterações?" do `confirmOnClose`: a `Confirmation` do kit
 * (`kind="discard"`, destrutiva, com os textos das `messages`). Aninhada no
 * diálogo: fica por cima, o Esc fecha só ela e, ao sair, o foco volta para
 * onde estava no diálogo. Desenhada nesta árvore, segue o `KitDefaults` em
 * volta do Dialog.
 */
function DiscardConfirmation({ open, onOpenChange, onDiscard }: DiscardConfirmationProps) {
  const { messages } = useKit();
  return (
    <Confirmation
      kind="discard"
      open={open}
      onOpenChange={onOpenChange}
      title={messages.discardChangesTitle}
      description={messages.discardChangesDescription}
      confirmLabel={messages.discard}
      cancelLabel={messages.keepEditing}
      destructive
      onConfirm={onDiscard}
    />
  );
}

/** Distância (px) a partir da qual mexer a alça conta como arrasto, e não toque. */
const HANDLE_DRAG_THRESHOLD = 24;

/** Movimento (px) que ainda conta como toque na alça; além dele, é arrasto. */
const HANDLE_TAP_SLOP = 8;

interface SheetHandleProps {
  maximized: boolean;
  onToggle: () => void;
  onMaximize: () => void;
  onRestore: () => void;
  onDismiss: () => void;
  /** Classes extras na alça (`classNames.handle` do Dialog). */
  className?: string;
}

/** Arrasto em curso na alça. */
interface HandleDrag {
  startY: number;
  /** Altura do popup no início, de onde a altura ao vivo parte. */
  startHeight: number;
  /** A alça cuida das duas direções (maximizado ou mouse); senão, só da subida. */
  ownsBoth: boolean;
  popup: HTMLElement | null;
}

/** Escreve (ou limpa, com `null`) a altura ao vivo do popup durante o arrasto. */
function setLiveHeight(popup: HTMLElement | null, height: number | null) {
  if (!popup) return;
  if (height === null) {
    delete popup.dataset.sheetDragging;
    popup.style.removeProperty("--drawer-content-height");
    popup.style.removeProperty("--drawer-content-max-height");
    return;
  }
  // Estilo direto no elemento: a altura acompanha o ponteiro a cada quadro sem
  // passar por render. O `data-sheet-dragging` tira a transição enquanto isso.
  popup.dataset.sheetDragging = "";
  popup.style.setProperty("--drawer-content-height", `${height}px`);
  popup.style.setProperty("--drawer-content-max-height", "100dvh");
}

/**
 * Alça do sheet. É um botão de verdade (o equivalente do gesto): tocar,
 * Enter ou Espaço alternam maximizar, e o `aria-expanded` diz o estado.
 *
 * O sheet segue o dedo nas duas direções:
 * - **Subir**, no compacto, é da alça: a altura cresce com o ponteiro, e
 *   soltar além do limiar maximiza (aquém, volta).
 * - **Descer**, no compacto e no toque, é do arrasto do próprio Drawer (o mesmo
 *   do corpo do sheet), que fecha.
 * - **Maximizado**, a alça cuida das duas: descer encolhe com o ponteiro e,
 *   além do limiar, volta ao compacto, sem fechar.
 * - **Mouse:** o Drawer não arrasta por botão, então a alça cuida das duas;
 *   descer no compacto fecha ao soltar.
 */
function SheetHandle({
  maximized,
  onToggle,
  onMaximize,
  onRestore,
  onDismiss,
  className,
}: SheetHandleProps) {
  const { messages } = useKit();
  const drag = useRef<HandleDrag | null>(null);
  const dragged = useRef(false);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const popup = event.currentTarget.closest<HTMLElement>('[data-slot="drawer-popup"]');
    const ownsBoth = maximized || event.pointerType === "mouse";
    // Sem propagar, o arrasto do Drawer não começa; no compacto com toque,
    // ele começa e fica com a descida.
    if (ownsBoth) event.stopPropagation();
    drag.current = {
      startY: event.clientY,
      startHeight: popup?.offsetHeight ?? 0,
      ownsBoth,
      popup,
    };
    dragged.current = false;
    // Captura: o soltar chega à alça mesmo com o dedo já longe dela.
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    const deltaY = event.clientY - current.startY;
    const followsPointer = maximized ? deltaY > 0 : deltaY < 0;
    setLiveHeight(
      current.popup,
      followsPointer ? Math.min(window.innerHeight, current.startHeight - deltaY) : null,
    );
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    setLiveHeight(current.popup, null);
    const deltaY = event.clientY - current.startY;
    // Passou da folga de toque: foi arrasto, e o clique que vem depois não
    // alterna. Aquém do limiar, o sheet só volta para onde estava.
    if (Math.abs(deltaY) >= HANDLE_TAP_SLOP) dragged.current = true;
    if (Math.abs(deltaY) < HANDLE_DRAG_THRESHOLD) return;
    if (maximized) {
      if (deltaY > 0) onRestore();
    } else if (deltaY < 0) onMaximize();
    else if (current.ownsBoth) onDismiss();
  };

  const handlePointerCancel = () => {
    setLiveHeight(drag.current?.popup ?? null, null);
    drag.current = null;
  };

  // O clique que o navegador dispara ao soltar um arrasto não alterna de novo.
  // Clique de teclado (`detail === 0`) sempre alterna.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (dragged.current && event.detail !== 0) {
      dragged.current = false;
      return;
    }
    onToggle();
  };

  return (
    <button
      type="button"
      data-slot="dialog-sheet-handle"
      aria-label={messages.dialogFullscreen}
      aria-expanded={maximized}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onTouchStart={(event) => {
        if (drag.current?.ownsBoth) event.stopPropagation();
      }}
      onClick={handleClick}
      className={cn(
        "relative flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-xl active:cursor-grabbing",
        "focus-visible:focus-outline-inset",
        // Área de toque de 44px, maior que a faixa visível.
        "before:absolute before:inset-x-0 before:-inset-y-2.5",
        "after:block after:h-1.5 after:w-24 after:rounded-full after:bg-input",
        className,
      )}
    />
  );
}
