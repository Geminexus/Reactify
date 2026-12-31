// O desenho do `Dialog` (fora do `src/index.ts`): a caixa centrada, o bottom
// sheet do celular e as faixas de dentro (corpo que rola, cabeçalho do sheet,
// o X). A lógica de abrir e fechar fica no `dialog.tsx`.
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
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
  DialogOverlay,
  DialogPortal,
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
import type { HeadingLevel } from "../../../foundations/vocabulary";
import { hasContent, renderSlot, type ClassNames } from "../../../lib/customization";
import type { KitBreakpoint, Responsive } from "../../../lib/breakpoints";
import { headingRender } from "../../../lib/heading";
import { recentInteractionType } from "../../../lib/interaction-type";
import { useKit } from "../../../lib/kit-provider";
import {
  hideClass,
  responsiveClasses,
  type ResponsiveTable,
} from "../../../lib/responsive-classes";
import type { ResponsiveScope } from "../../../lib/responsive-scope";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import type { DialogHeaderSlot, DialogPart, DialogProps } from "./dialog";
import type { ChangeDetails, DialogPopupProps } from "./dialog-internals";
import { SheetHandle } from "./sheet-handle";
import { DialogFoldContext, useSheetCompactHeight, useSheetFold } from "./dialog-fold";
import { backgroundRootClass, DialogBackground, type TitleHiddenClasses } from "./dialog-extras";

/** Dentro de um `Dialog` do kit (caixa ou sheet): o diálogo aberto dali é aninhado. */
const InsideDialogContext = createContext(false);

// O `--surface` repete o fundo da caixa (o do popover) para as peças fixas de
// dentro (cabeçalho e rodapé da DataTable, via `bg-surface`) cobrirem o que
// rola sem destoar, como no `Card`.
const surfaceClass = "[--surface:var(--popover)]";

// O X por breakpoint: a classe que o esconde (o `hideClass` do valor invertido)
// e o respiro do cabeçalho, que segue o mesmo breakpoint. Texto inteiro no
// fonte, para o Tailwind gerar.
const boxHeaderPad: ResponsiveTable<boolean> = {
  base: { true: "pr-16", false: "pr-6" },
  sm: { true: "sm:pr-16", false: "sm:pr-6" },
  md: { true: "md:pr-16", false: "md:pr-6" },
  lg: { true: "lg:pr-16", false: "lg:pr-6" },
  xl: { true: "xl:pr-16", false: "xl:pr-6" },
};
const boxHeaderPadContainer: ResponsiveTable<boolean> = {
  base: { true: "pr-16", false: "pr-6" },
  sm: { true: "@kit-sm:pr-16", false: "@kit-sm:pr-6" },
  md: { true: "@kit-md:pr-16", false: "@kit-md:pr-6" },
  lg: { true: "@kit-lg:pr-16", false: "@kit-lg:pr-6" },
  xl: { true: "@kit-xl:pr-16", false: "@kit-xl:pr-6" },
};
// Sem o X, o sheet volta ao `p-4` do primitivo.
const sheetHeaderPad: ResponsiveTable<boolean> = {
  base: { true: "pr-14", false: "" },
  sm: { true: "sm:pr-14", false: "sm:pr-4" },
  md: { true: "md:pr-14", false: "md:pr-4" },
  lg: { true: "lg:pr-14", false: "lg:pr-4" },
  xl: { true: "xl:pr-14", false: "xl:pr-4" },
};
const sheetHeaderPadContainer: ResponsiveTable<boolean> = {
  base: { true: "pr-14", false: "" },
  sm: { true: "@kit-sm:pr-14", false: "@kit-sm:pr-4" },
  md: { true: "@kit-md:pr-14", false: "@kit-md:pr-4" },
  lg: { true: "@kit-lg:pr-14", false: "@kit-lg:pr-4" },
  xl: { true: "@kit-xl:pr-14", false: "@kit-xl:pr-4" },
};

/** As classes do `closable` já resolvidas: o X e o respiro de cada cabeçalho. */
export interface ClosableClasses {
  close: string;
  boxHeader: string;
  sheetHeader: string;
}

/**
 * As classes do `closable` por breakpoint, pelo escopo do diálogo (a tela ou,
 * com `breakpointsOf="container"`, a caixa). O X fica montado e some por CSS;
 * o respiro do cabeçalho some onde ele some.
 */
export function closableClasses(
  closable: Responsive<boolean>,
  scope: ResponsiveScope,
  mobileBreakpoint: KitBreakpoint,
): ClosableClasses {
  const options = { scope, mobileBreakpoint, fallback: true, label: "Dialog.closable" };
  const hidden: Responsive<boolean> =
    typeof closable === "boolean"
      ? !closable
      : (Object.fromEntries(
          Object.entries(closable).map(([key, shown]) => [key, !shown]),
        ) as Responsive<boolean>);
  return {
    close: hideClass(hidden, { scope, mobileBreakpoint, label: "Dialog.closable" }),
    boxHeader: responsiveClasses(
      closable,
      { screen: boxHeaderPad, container: boxHeaderPadContainer },
      options,
    ),
    sheetHeader: responsiveClasses(
      closable,
      { screen: sheetHeaderPad, container: sheetHeaderPadContainer },
      options,
    ),
  };
}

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
 * transição, e o deslocamento do arrasto do Base UI vira o da alça
 * (`--sheet-drag-offset`, o quanto o sheet desceu abaixo da altura compacta;
 * `!` vence o estilo inline dele, e zera o amortecido que ele aplicaria ao
 * subir). Ao fechar pela alça, a altura e o deslocamento ficam no popup
 * durante a saída (`dismissFromPose`, na alça): ela parte de onde o dedo
 * soltou.
 *
 * A saída por gesto é linear e dura o tempo que o resto do sheet leva no ritmo
 * do dedo. A do primitivo (a força do gesto vezes a duração rápida, com a
 * curva de entrada) durava de 15 a 150 ms e começava 6× mais rápida que a
 * média: o sheet saltava para fora num quadro, com o fundo ainda escuro, e o
 * fechar por arrasto piscava.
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
  "data-sheet-dragging:duration-0 data-sheet-dragging:[--drawer-swipe-movement-y:var(--sheet-drag-offset,0px)]!",
  // Na entrada só o deslizar anima: a altura da dobra, gravada antes da
  // pintura, não vira um encolher durante a subida.
  "data-starting-style:[transition-property:transform,opacity]",
  // Saída por gesto: linear, na duração do gesto. Do arrasto do Drawer, a
  // duração física do Base UI (80 a 360 ms, a distância que falta sobre a
  // velocidade), que ele entrega comprimida em `--drawer-swipe-strength`
  // (0,1 a 1); da alça, a que ela mede (`--sheet-exit-duration`). Nas duas, o
  // teto é a duração lenta do kit: o gesto fraco não passa de 320 ms.
  "data-swipe-dismiss:[--sheet-exit-duration:min(var(--duration-slow),calc(80ms_+_(var(--drawer-swipe-strength)_-_0.1)_*_311.11ms))]",
  "data-ending-style:data-swipe-dismiss:ease-linear data-ending-style:data-swipe-dismiss:duration-(--sheet-exit-duration)",
  "data-ending-style:data-sheet-dismissing:ease-linear data-ending-style:data-sheet-dismissing:duration-(--sheet-exit-duration)",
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
    firstTabbable(popup.querySelector('[data-slot="dialog-footer"]')) ??
    popup
  );
}

/** O que a caixa e o sheet recebem do `Dialog`: o estado já resolvido. */
export interface DialogFrameProps {
  /** O ativador, já com o abrir no clique. */
  trigger: ReactNode;
  open: boolean;
  onOpenChange: (next: boolean, details: ChangeDetails) => void;
  onOpenChangeComplete: DialogProps["onOpenChangeComplete"];
  role: NonNullable<DialogProps["role"]>;
  /** As props nativas do app, com o aviso de recusa e o `aria-busy`. */
  popupProps: DialogPopupProps;
  /** A ref do popup (o contêiner dos breakpoints e a do app). */
  popupRef: (node: HTMLDivElement | null) => void;
  /** As classes do popup que valem nos dois modos (contêiner, recusa, app). */
  className: string;
  classNames: ClassNames<DialogPart> | undefined;
  title: ReactNode;
  titleId: string;
  description: ReactNode;
  headingLevel: HeadingLevel | undefined;
  /** O `slots.header` do Dialog (o conteúdo do cabeçalho). */
  headerSlot: NonNullable<DialogProps["slots"]>["header"];
  /** Se o X é montado (`false` simples tira; por breakpoint, fica e some por CSS). */
  closable: boolean;
  /** As classes do X e do respiro do cabeçalho por breakpoint. */
  closeClasses: ClosableClasses;
  /** As classes do `titleHidden`: o título e o cabeçalho por breakpoint. */
  titleClasses: TitleHiddenClasses;
  /** O fundo atrás do painel inteiro (`background`). */
  background: ReactNode;
  loading: boolean;
  body: ReactNode;
  footer: ReactNode;
  /** Envolve corpo e rodapé: o escopo dos breakpoints e o `<form>` do `onSubmit`. */
  wrap: (content: ReactNode) => ReactNode;
  /** O "Descartar alterações?" (só com `confirmOnClose`). */
  discardConfirmation: ReactNode;
}

interface DialogSheetProps extends DialogFrameProps {
  maximized: boolean;
  onMaximizedChange: (update: boolean | ((current: boolean) => boolean)) => void;
  /** As ações do Drawer: a alça fecha por elas. */
  actionsRef: RefObject<DrawerPrimitive.Root.Actions | null>;
  /**
   * O pedido de fechar pela alça (passa pelo `persistent` e pelo
   * `confirmOnClose`); devolve se o sheet de fato começou a fechar.
   */
  onHandleDismiss: () => boolean;
  /** A subida pela alça em curso, para o `expanding` dos controles. */
  onExpandingChange: (expanding: boolean) => void;
}

/** O bottom sheet do celular, com a alça, o cabeçalho, o corpo e o rodapé. */
export function DialogSheet({
  trigger,
  open,
  onOpenChange,
  onOpenChangeComplete,
  role,
  popupProps,
  popupRef,
  className,
  classNames,
  title,
  titleId,
  description,
  headingLevel,
  headerSlot,
  closable,
  closeClasses,
  titleClasses,
  background,
  loading,
  body,
  footer,
  wrap,
  discardConfirmation,
  maximized,
  onMaximizedChange,
  actionsRef,
  onHandleDismiss,
  onExpandingChange,
}: DialogSheetProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [fold, setFold] = useState<HTMLElement | null>(null);
  // O popup também em estado: ele monta depois da abertura (no portal), e a
  // medida da altura compacta precisa saber quando ele chega.
  const [sheet, setSheetElement] = useState<HTMLDivElement | null>(null);
  useSheetFold(sheetRef, fold, maximized);
  const getCompactHeight = useSheetCompactHeight(sheet, fold, maximized);
  const setSheet = useCallback(
    (node: HTMLDivElement | null) => {
      sheetRef.current = node;
      setSheetElement(node);
      popupRef(node);
    },
    [popupRef],
  );
  return (
    <>
      {trigger}
      <Drawer
        open={open}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        actionsRef={actionsRef}
      >
        <InsideDialogContext.Provider value>
          <DrawerContent
            // A raiz é a do Dialog nos dois modos (o primitivo marcaria `drawer-popup`).
            data-slot="dialog"
            role={role}
            data-maximized={maximized ? "" : undefined}
            {...popupProps}
            ref={setSheet}
            // O `trigger` do kit e o `open` controlado não passam pelo gatilho do
            // Base UI: o `openType` chega vazio, e vale o último gesto da pessoa.
            initialFocus={(openType) =>
              sheetInitialFocus(sheetRef.current, openType || recentInteractionType())
            }
            className={cn(sheetClass, backgroundRootClass(background), className)}
            classNames={{ backdrop: classNames?.backdrop }}
          >
            <DialogBackground background={background} className={classNames?.background} />
            {/* A alça vem primeiro no DOM, como na tela: a ordem de leitura e
            de Tab é a visual. O foco inicial não cai nela (`initialFocus`). */}
            <SheetHandle
              maximized={maximized}
              onToggle={() => onMaximizedChange((current) => !current)}
              onMaximize={() => onMaximizedChange(true)}
              onRestore={() => onMaximizedChange(false)}
              onDismiss={onHandleDismiss}
              getCompactHeight={getCompactHeight}
              onExpandingChange={onExpandingChange}
              className={classNames?.handle}
            />
            <SheetHeader
              title={title}
              titleId={titleId}
              description={description}
              headingLevel={headingLevel}
              headerSlot={headerSlot}
              closable={closable}
              closeClasses={closeClasses}
              titleClasses={titleClasses}
              loading={loading}
              classNames={classNames}
            />
            {wrap(
              <DialogFoldContext.Provider value={setFold}>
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
                  <DrawerFooter
                    data-slot="dialog-footer"
                    className={cn("pt-2", classNames?.footer)}
                  >
                    {footer}
                  </DrawerFooter>
                )}
              </DialogFoldContext.Provider>,
            )}
            {discardConfirmation}
          </DrawerContent>
        </InsideDialogContext.Provider>
      </Drawer>
    </>
  );
}

interface DialogBoxProps extends DialogFrameProps {
  fullscreen: boolean;
  /** As classes da largura por breakpoint (`size`). */
  sizeClassName: string;
}

/**
 * A caixa centrada (ou a tela cheia).
 *
 * O recuo lateral sai da caixa e vai para cada faixa: o corpo ocupa a
 * largura inteira, então a barra de rolagem fica na borda do diálogo, e o
 * recuo, dentro do que rola, absorve o que vaza de leve do conteúdo (anel de
 * foco, área de toque) sem abrir rolagem horizontal. O `py-1` do corpo faz o
 * mesmo no topo e no fundo: o anel de 3px de um campo na borda não é cortado.
 */
export function DialogBox({
  trigger,
  open,
  onOpenChange,
  onOpenChangeComplete,
  role,
  popupProps,
  popupRef,
  className,
  classNames,
  title,
  titleId,
  description,
  headingLevel,
  headerSlot,
  closable,
  closeClasses,
  titleClasses,
  background,
  loading,
  body,
  footer,
  wrap,
  discardConfirmation,
  fullscreen,
  sizeClassName,
}: DialogBoxProps) {
  // Aberta de dentro de outro diálogo ou de um sheet do kit, a caixa não
  // ganha fundo do Base UI (ele só desenha o do diálogo de fora), e o toque
  // fora cairia no fundo ou na moldura do de baixo, que não é o dela: nada
  // fecharia. Um fundo próprio, transparente, fica entre os dois e recebe o
  // toque. Sai do contexto (e não do `data-nested` do popup) para o portal
  // dele nascer antes do portal da caixa, e ficar atrás dela.
  const nested = useContext(InsideDialogContext);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const setBox = useCallback(
    (node: HTMLDivElement | null) => {
      boxRef.current = node;
      popupRef(node);
    },
    [popupRef],
  );
  return (
    <>
      {trigger}
      <DialogRoot
        open={open}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
      >
        {nested && (
          <DialogPortal>
            <DialogOverlay
              forceRender
              className="bg-transparent supports-backdrop-filter:backdrop-blur-none"
            />
          </DialogPortal>
        )}
        <InsideDialogContext.Provider value>
          <DialogPopup
            // A raiz do Dialog (o primitivo marcaria `dialog-content`).
            data-slot="dialog"
            role={role}
            showCloseButton={false}
            data-fullscreen={fullscreen ? "" : undefined}
            // Aberta por toque, o foco vai à caixa, não ao primeiro campo: o
            // teclado do celular não sobe sozinho. O `trigger` do kit e o
            // `open` controlado não passam pelo gatilho do Base UI (o
            // `openType` chega vazio): vale o último gesto da pessoa.
            initialFocus={(openType) =>
              (openType || recentInteractionType()) === "touch" ? boxRef.current : true
            }
            {...popupProps}
            ref={setBox}
            className={cn(
              "grid-rows-[auto_minmax(0,1fr)_auto] px-0",
              surfaceClass,
              fullscreen ? fullscreenClass : ["max-h-[85dvh]", sizeClassName],
              backgroundRootClass(background),
              className,
            )}
            classNames={{ backdrop: classNames?.backdrop }}
          >
            <DialogBackground background={background} className={classNames?.background} />
            {/* Sem o X, o título usa a largura que ele reservava. */}
            <DialogHeader
              className={cn(
                closable ? closeClasses.boxHeader : "pr-6",
                "pl-6",
                titleClasses.header,
                classNames?.header,
              )}
            >
              {headerContent(headerSlot, {
                title,
                description,
                renderTitle: () => (
                  <DialogTitle
                    id={titleId}
                    render={headingRender(headingLevel)}
                    className={cn(
                      "text-title leading-snug text-balance",
                      titleClasses.title,
                      classNames?.title,
                    )}
                  >
                    {title}
                  </DialogTitle>
                ),
                renderDescription: () =>
                  hasContent(description) && (
                    <DialogDescription render={<div />} className={classNames?.description}>
                      {description}
                    </DialogDescription>
                  ),
              })}
            </DialogHeader>
            {wrap(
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
            )}
            {/* O X é daqui (não o do primitivo): o `loading` o desabilita. */}
            {closable && (
              <CloseButton
                disabled={loading}
                className={cn(closeClasses.close, classNames?.close)}
              />
            )}
            {discardConfirmation}
          </DialogPopup>
        </InsideDialogContext.Provider>
      </DialogRoot>
    </>
  );
}

/**
 * O corpo que rola, a região do mecanismo único (`useScrollRegion`, no eixo
 * vertical). A ponta que esconde conteúdo esmaece e se marca em
 * `data-scroll-start` e `data-scroll-end`: a linha não é cortada seca por trás
 * do cabeçalho ou do rodapé.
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
  // Corpo que rola e sem nada focável dentro: sem uma parada de Tab, o teclado
  // não alcança o que passa da caixa (as setas rolam). O hook refaz a
  // varredura a cada troca de conteúdo: etapa nova de mesmas pontas não herda
  // a decisão da anterior.
  const { regionProps } = useScrollRegion({
    axis: "block",
    content: children,
    focusable: "auto",
    labelledBy,
  });
  return (
    <div
      {...regionProps}
      data-slot="dialog-body"
      className={cn(
        regionProps.className,
        "overflow-y-auto focus-visible:focus-outline-inset",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * O conteúdo do cabeçalho: o `slots.header` (com `renderDefault`, o título e
 * a descrição do kit) ou, sem ele, o título e a descrição. O invólucro (o
 * recuo, o lugar do X) fica com quem chama.
 */
function headerContent(slot: DialogFrameProps["headerSlot"], vars: DialogHeaderSlot): ReactNode {
  return renderSlot(slot, vars, () => (
    <>
      {vars.renderTitle()}
      {vars.renderDescription()}
    </>
  ));
}

interface SheetHeaderProps {
  title: ReactNode;
  titleId: string;
  description?: ReactNode;
  headingLevel?: HeadingLevel;
  headerSlot: DialogFrameProps["headerSlot"];
  closable: boolean;
  closeClasses: ClosableClasses;
  titleClasses: TitleHiddenClasses;
  loading: boolean;
  classNames?: ClassNames<DialogPart>;
}

/** Cabeçalho do sheet: título, descrição e o X no canto (com `closable`). */
function SheetHeader({
  title,
  titleId,
  description,
  headingLevel,
  headerSlot,
  closable,
  closeClasses,
  titleClasses,
  loading,
  classNames,
}: SheetHeaderProps) {
  return (
    <DrawerHeader
      data-slot="dialog-header"
      className={cn(
        "relative pb-2 text-left",
        closable && closeClasses.sheetHeader,
        titleClasses.header,
        classNames?.header,
      )}
    >
      {/* O cabeçalho do primitivo centraliza no eixo vertical; o título fica
          à esquerda, como a descrição. */}
      {headerContent(headerSlot, {
        title,
        description,
        renderTitle: () => (
          <DrawerTitle
            data-slot="dialog-title"
            id={titleId}
            render={headingRender(headingLevel)}
            className={cn(
              "text-left text-title leading-snug text-balance",
              titleClasses.title,
              classNames?.title,
            )}
          >
            {title}
          </DrawerTitle>
        ),
        renderDescription: () =>
          hasContent(description) && (
            <DrawerDescription
              render={<div />}
              data-slot="dialog-description"
              className={cn("text-left", classNames?.description)}
            >
              {description}
            </DrawerDescription>
          ),
      })}
      {closable && (
        <CloseButton
          sheet
          disabled={loading}
          className={cn(closeClasses.close, classNames?.close)}
        />
      )}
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
      // No sheet, o primitivo da gaveta marca `drawer-close`: a parte é a do Dialog.
      data-slot="dialog-close"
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
