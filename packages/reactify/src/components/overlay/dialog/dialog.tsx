import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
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
import { useOverflowEdges } from "../../../hooks/use-overflow-edges";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import type { Responsive } from "../../../lib/breakpoints";
import {
  responsiveClasses,
  type ResponsiveTable,
  type ResponsiveTables,
} from "../../../lib/responsive-classes";
import { ResponsiveScopeProvider, useScopeElement } from "../../../lib/responsive-scope";
import { withOpenOnClick, type TriggerElement } from "../../../lib/trigger";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
// Import circular (dialog → confirmation → dialog): seguro porque
// `Confirmation` só é lida no render; nunca no topo do módulo.
import { Confirmation } from "./confirmation";
import { DialogForm, useRefusal, warnInvalidUse, withRefusalProps } from "./dialog-internals";
import { SheetHandle } from "./sheet-handle";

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
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * Sem a prop, os breakpoints são os da tela (`md:`); uma caixa de 672px
   * nunca chegaria ao `@kit-md` (um formulário de duas colunas viraria uma).
   * O diálogo abre em portal, fora de qualquer painel, então não herda o
   * contêiner de onde foi aberto. `"container"` (opt-in) faz o conteúdo seguir
   * a largura da caixa (ou do sheet), que ganha `@container`; `"screen"` é o
   * mesmo que sem a prop.
   */
  breakpointsOf?: "screen" | "container";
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
   * depois de salvar sem estado no app. Com `loading`, o envio é ignorado
   * (o Enter num campo não reenvia). Não use com outro `<form>` dentro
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
  /**
   * Largura máxima a partir de `sm`; não vale em tela cheia nem no sheet.
   * Aceita valor por breakpoint (`{ base: "md", lg: "lg" }`), sempre pela
   * tela: a caixa abre sobre a página, fora de qualquer contêiner (o escopo
   * de contêiner do Dialog vale para o conteúdo dela). Resolvido por CSS, sem
   * esperar a hidratação.
   */
  size?: Responsive<DialogSize>;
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
   * parte que não aparece não recebe classe. Os `data-*` de estado estão em
   * `dialogStates` (`data-fullscreen`, `data-maximized`, `data-refused`…).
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

/** Os atributos `data-*` estáveis do Dialog (`StateAttribute`). */
export const dialogStates = [
  {
    part: "root",
    attr: "data-fullscreen",
    when: 'A caixa ocupa a tela inteira (`fullscreen`, ou `"mobile"` no celular).',
  },
  {
    part: "root",
    attr: "data-maximized",
    when: "O sheet do celular está maximizado (pela alça).",
  },
  {
    part: "root",
    attr: "data-sheet-dragging",
    when: "A alça do sheet está sendo arrastada (a altura segue o ponteiro).",
  },
  {
    part: "root",
    attr: "data-refused",
    when: "Uma tentativa de fechar foi recusada (`persistent`, `loading`) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.",
  },
  {
    part: "body",
    attr: "data-scroll-start",
    when: "O corpo rola e há conteúdo escondido acima da vista.",
  },
  {
    part: "body",
    attr: "data-scroll-end",
    when: "O corpo rola e há conteúdo escondido abaixo da vista.",
  },
] as const satisfies readonly StateAttribute<DialogPart>[];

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

// A largura da caixa por breakpoint da tela; a `base` já começa em `sm` (abaixo
// dele a caixa ocupa a largura da tela). A caixa abre em portal, fora de todo
// contêiner: o Dialog lê sempre a da tela, e a de contêiner só a repete.
const sizeTable: ResponsiveTable<DialogSize> = {
  base: { sm: "sm:max-w-sm", md: "sm:max-w-md", lg: "sm:max-w-2xl" },
  sm: { sm: "sm:max-w-sm", md: "sm:max-w-md", lg: "sm:max-w-2xl" },
  md: { sm: "md:max-w-sm", md: "md:max-w-md", lg: "md:max-w-2xl" },
  lg: { sm: "lg:max-w-sm", md: "lg:max-w-md", lg: "lg:max-w-2xl" },
  xl: { sm: "xl:max-w-sm", md: "xl:max-w-md", lg: "xl:max-w-2xl" },
};
const sizeTables: ResponsiveTables<DialogSize> = { screen: sizeTable, container: sizeTable };

/** As props do Dialog que aceitam valor por breakpoint. */
export const dialogResponsiveProps = ["size"] as const;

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
 * O `hide` e os valores por breakpoint do corpo e do rodapé seguem a tela;
 * com `breakpointsOf="container"`, a largura da caixa (ou do sheet), como o
 * `Card`. A caixa abre em portal: não herda o contêiner do painel de onde foi
 * aberta. O Dialog não tem `hide`: ele é
 * aberto e fechado, não escondido. O `size` aceita valor por breakpoint
 * (`dialogResponsiveProps`), sempre pela tela.
 *
 * O modo é decidido uma vez, ao abrir (lido do store de breakpoints da tela na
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
  const titleId = useId();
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
    breakpointsOf,
    ref,
    ...popupRest
  } = useKitDefaults("Dialog", allProps, { size: "md" });
  // A caixa (ou o sheet) é o contêiner dos breakpoints do conteúdo só por
  // opt-in; sem ele, a tela (o portal sai de qualquer contêiner em volta). O
  // provider fica sempre montado: trocar a prop não remonta o conteúdo.
  const [popup, setPopup] = useScopeElement(ref);
  const asContainer = breakpointsOf === "container";
  const popupContainer = asContainer && "@container";
  const scoped = (content: ReactNode) => (
    <ResponsiveScopeProvider scope={asContainer ? "container" : "screen"} container={popup}>
      {content}
    </ResponsiveScopeProvider>
  );
  warnInvalidUse({ open: givenOpen, defaultOpen, trigger, closable, persistent, actions });
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "Dialog.open",
  });
  const { mobileBreakpoint } = useKit().display;
  // Pela tela, mesmo dentro de um contêiner: a caixa abre em portal.
  const sizeClassName = responsiveClasses(size, sizeTables, {
    scope: "screen",
    mobileBreakpoint,
    fallback: "md",
    label: "Dialog.size",
  });
  const [isMobile, setIsMobile] = useState(() => matchesMobile(mobileBreakpoint));
  const [wasOpen, setWasOpen] = useState(open);
  const [maximized, setMaximized] = useState(false);
  const refusal = useRefusal();
  const [confirming, setConfirming] = useState(false);
  const rootActions = useRef<DrawerPrimitive.Root.Actions | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const setSheet = useCallback(
    (node: HTMLDivElement | null) => {
      sheetRef.current = node;
      setPopup(node);
    },
    [setPopup],
  );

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
    <DialogForm onSubmit={onSubmit} loading={loading} controls={controls}>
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
  const triggerElement = trigger && withOpenOnClick(trigger, () => setOpen(true), open);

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
            ref={setSheet}
            initialFocus={(openType) => sheetInitialFocus(sheetRef.current, openType)}
            className={cn(sheetClass, popupContainer, refusal.className, className)}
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
              titleId={titleId}
              description={description}
              closable={closable}
              loading={loading}
              classNames={classNames}
            />
            {scoped(
              withForm(
                <>
                  <DialogBody
                    labelledBy={titleId}
                    className={cn(
                      "min-h-0 flex-1 px-4 py-2",
                      // Sem rodapé, o corpo é que sobe da barra de gestos.
                      !footer && "pb-[max(--spacing(4),env(safe-area-inset-bottom))]",
                      classNames?.body,
                    )}
                  >
                    {body}
                  </DialogBody>
                  {footer && (
                    <DrawerFooter className={cn("pt-2", classNames?.footer)}>{footer}</DrawerFooter>
                  )}
                </>,
              ),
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
          ref={setPopup}
          className={cn(
            "grid-rows-[auto_minmax(0,1fr)_auto] px-0",
            surfaceClass,
            popupContainer,
            isFullscreen ? fullscreenClass : ["max-h-[85dvh]", sizeClassName],
            refusal.className,
            className,
          )}
          classNames={{ backdrop: classNames?.backdrop }}
        >
          {/* Sem o X, o título usa a largura que ele reservava. */}
          <DialogHeader className={cn(closable ? "pr-16" : "pr-6", "pl-6", classNames?.header)}>
            <DialogTitle
              id={titleId}
              className={cn("text-title leading-snug text-balance", classNames?.title)}
            >
              {title}
            </DialogTitle>
            {hasContent(description) && (
              <DialogDescription className={classNames?.description}>
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
          {scoped(
            withForm(
              <>
                <DialogBody
                  labelledBy={titleId}
                  className={cn("min-h-0 px-6 py-1", classNames?.body)}
                >
                  {body}
                </DialogBody>
                {footer && (
                  // Quebra a linha quando os rótulos não cabem (rótulo longo ou
                  // alongado por slot), em vez de vazar da caixa.
                  <DialogFooter className={cn("px-6 sm:flex-wrap", classNames?.footer)}>
                    {footer}
                  </DialogFooter>
                )}
              </>,
            ),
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
 * O corpo que rola. A ponta que esconde conteúdo esmaece (a máscara do
 * ButtonToggle, no eixo vertical) e se marca em `data-scroll-start` e
 * `data-scroll-end`: a linha não é cortada seca por trás do cabeçalho ou do rodapé.
 */
function DialogBody({
  className,
  children,
  labelledBy,
}: {
  className?: string;
  children: ReactNode;
  /** O id do título do diálogo: dá nome à região quando o corpo vira parada de Tab. */
  labelledBy: string;
}) {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const { edges, measure } = useOverflowEdges(element, children, "block");
  const [needsStop, setNeedsStop] = useState(false);
  const scrolls = edges.start || edges.end;
  // Corpo que rola e sem nada focável dentro: sem uma parada de Tab, o teclado
  // não alcança o que passa da caixa (as setas rolam). A varredura roda depois
  // do commit, no DOM já atualizado, e a cada troca de conteúdo: etapa nova de
  // mesmas pontas não herda a decisão da anterior.
  useLayoutEffect(() => {
    setNeedsStop(scrolls && element !== null && tabbable(element).length === 0);
  }, [element, scrolls, children]);
  return (
    <div
      ref={setElement}
      tabIndex={needsStop ? 0 : undefined}
      role={needsStop ? "region" : undefined}
      aria-labelledby={needsStop ? labelledBy : undefined}
      onScroll={measure}
      data-slot="dialog-body"
      data-scroll-start={edges.start || undefined}
      data-scroll-end={edges.end || undefined}
      className={cn(
        "overflow-y-auto focus-visible:focus-outline-inset [--fade-end:0px] [--fade-start:0px] [mask-image:linear-gradient(to_bottom,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] data-scroll-end:[--fade-end:--spacing(6)] data-scroll-start:[--fade-start:--spacing(6)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

interface SheetHeaderProps {
  title: ReactNode;
  titleId: string;
  description?: ReactNode;
  closable: boolean;
  loading: boolean;
  classNames?: ClassNames<DialogPart>;
}

/** Cabeçalho do sheet: título, descrição e o X no canto (com `closable`). */
function SheetHeader({
  title,
  titleId,
  description,
  closable,
  loading,
  classNames,
}: SheetHeaderProps) {
  return (
    <DrawerHeader
      className={cn("relative pb-2 text-left", closable && "pr-14", classNames?.header)}
    >
      {/* O cabeçalho do primitivo centraliza no eixo vertical; o título fica
          à esquerda, como a descrição. */}
      <DrawerTitle
        id={titleId}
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
