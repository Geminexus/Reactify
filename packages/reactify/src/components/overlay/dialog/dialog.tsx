import {
  createContext,
  useContext,
  useEffect,
  useId,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  hasContent,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import type { HeadingLevel } from "../../../foundations/vocabulary";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import type { Responsive } from "../../../lib/breakpoints";
import {
  responsiveClasses,
  type ResponsiveTable,
  type ResponsiveTables,
} from "../../../lib/responsive-classes";
import { ResponsiveScopeProvider, useScopeElement } from "../../../lib/responsive-scope";
import { trackInteractionType } from "../../../lib/interaction-type";
import { withOpenOnClick, type TriggerElement } from "../../../lib/trigger";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
// Import circular (dialog → confirmation → dialog): seguro porque
// `Confirmation` só é lida no render; nunca no topo do módulo.
import { Confirmation } from "./confirmation";
import { DialogForm, useDialogOpen, warnInvalidUse, withRefusalProps } from "./dialog-internals";
import { closableClasses, DialogBox, DialogSheet, type DialogFrameProps } from "./dialog-layout";
import { titleHiddenClasses } from "./dialog-extras";

export { DialogFold } from "./dialog-fold";

export type DialogSize = "sm" | "md" | "lg";

/** O que o conteúdo em função recebe para agir no diálogo. */
export interface DialogControls {
  /**
   * Fecha o diálogo. É um fechar explícito, como o Cancelar: não passa pelo
   * `confirmOnClose`.
   */
  close: () => void;
  /** Se o diálogo está em forma de bottom sheet (celular, com `mobile="sheet"`). */
  sheet: boolean;
  /** Se o sheet ocupa a tela inteira; na caixa, sempre `false`. */
  maximized: boolean;
  /**
   * Se a pessoa está puxando a alça para cima (o sheet cresce com o dedo e
   * ainda não foi solto): para adiantar o que só aparece maximizado, antes do
   * soltar. Volta a `false` ao soltar ou cancelar; na caixa, sempre `false`.
   */
  expanding: boolean;
  /**
   * Maximiza (`true`) ou volta à altura do conteúdo (`false`), como a alça.
   * Na caixa, não faz nada. Com `maximized` controlado, só avisa o app.
   */
  setMaximized: (maximized: boolean) => void;
}

// Fora de um Dialog: nada a fechar nem maximizar.
const neutralControls: DialogControls = {
  close: () => undefined,
  sheet: false,
  maximized: false,
  expanding: false,
  setMaximized: () => undefined,
};

const DialogControlsContext = createContext<DialogControls>(neutralControls);

/**
 * Os controles do Dialog em volta, para uma peça em qualquer profundidade do
 * conteúdo: fechar, saber se é sheet e maximizar ("Ver mais" que abre o sheet
 * inteiro). Fora de um Dialog, o estado neutro (nada acontece).
 *
 * @example
 * const { sheet, maximized, setMaximized } = useDialogControls();
 * {sheet && !maximized && <Button onClick={() => setMaximized(true)}>Ver mais</Button>}
 */
export function useDialogControls(): DialogControls {
  return useContext(DialogControlsContext);
}

/**
 * O que o `slots.header` recebe: o `title` e a `description` dados e as peças
 * do kit prontas, para reaproveitar uma delas no desenho próprio.
 */
export interface DialogHeaderSlot {
  title: ReactNode;
  description: ReactNode;
  /**
   * O título do kit: o elemento do `headingLevel`, com o id que dá nome ao
   * diálogo (e à região do corpo que rola). Desenhe-o no slot, ou o diálogo
   * fica sem nome acessível (avisa em dev).
   */
  renderTitle: () => ReactNode;
  /** A descrição do kit, ligada como descrição acessível; nada sem `description`. */
  renderDescription: () => ReactNode;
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
   * Nível do título (`h1`…`h6`), para o diálogo seguir a hierarquia da página.
   * Sem ele, o título é `h2`.
   */
  headingLevel?: HeadingLevel;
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
   * pelas `actions`, Esc, clique fora e o gesto (esses, só sem `persistent`):
   * o `closable` só controla o X. Aceita valor por breakpoint, resolvido por
   * CSS (o X fica montado e some, e o respiro do cabeçalho some junto), pela
   * tela ou, com `breakpointsOf="container"`, pela caixa; o `mobile` segue a
   * tela.
   *
   * @example
   * <Dialog closable={{ mobile: false }} title="Renomear projeto">…</Dialog> // sem o X no celular
   */
  closable?: Responsive<boolean>;
  /**
   * Deixa o título só para o leitor de tela: continua dando nome ao diálogo,
   * mas não aparece. Aceita valor por breakpoint, resolvido por CSS, como o
   * `closable` (`{ mobile: true }`: escondido só no celular, onde a alça do
   * sheet já basta). Sem descrição nem `slots.header`, o cabeçalho some junto
   * onde o título some, e o corpo sobe até a alça (ou até o topo da caixa);
   * com o X à vista, ele fica no canto, sobre o topo do corpo. Padrão `false`.
   *
   * @example
   * <Dialog title="Detalhes do pedido" titleHidden={{ mobile: true }}>…</Dialog>
   */
  titleHidden?: Responsive<boolean>;
  /**
   * No sheet do celular, se ele ocupa a tela inteira (o que a alça alterna).
   * Controlado com `onMaximizedChange`; sem ele, estado interno, que volta ao
   * `defaultMaximized` a cada abertura. Na caixa, não vale. O conteúdo lê e
   * muda o mesmo estado por `useDialogControls()` (ou pelo `children` em
   * função).
   */
  maximized?: boolean;
  /** O `maximized` de cada abertura sem controle. Padrão `false` (a altura do conteúdo). */
  defaultMaximized?: boolean;
  /** Avisa quando a alça ou o conteúdo maximiza ou volta à altura do conteúdo. */
  onMaximizedChange?: (maximized: boolean) => void;
  /**
   * Fundo atrás do painel inteiro (alça, cabeçalho, corpo e rodapé), no
   * formato dele: segue o raio da caixa e o do sheet (reto quando maximizado),
   * fica parado enquanto o corpo rola e não recebe toque. Para a capa borrada
   * de um item, um degradê da marca, uma textura. A camada é a parte
   * `background` (`classNames.background`); o conteúdo dela ocupa a camada
   * inteira (posicione dentro dela, como um `absolute` no topo).
   *
   * @example
   * <Dialog title="Pedido 1042" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Dialog>
   */
  background?: ReactNode;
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
   * Classes por parte (`dialogParts`): `backdrop`, `background` (com o
   * `background`), `header`, `title`, `description`, `body`, `footer`,
   * `close` e `handle` (só no sheet). A
   * parte que não aparece não recebe classe. Os `data-*` de estado estão em
   * `dialogStates` (`data-fullscreen`, `data-maximized`, `data-refused`…).
   */
  classNames?: ClassNames<DialogPart>;
  /**
   * Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um selo
   * ou um ícone ao lado do título, um passo acima dele). Recebe o `title`, a
   * `description` e as peças do kit (`renderTitle`, `renderDescription`) e o
   * padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do
   * cabeçalho (o recuo, o lugar do X) e a parte `header` do `classNames`.
   * Aceita padrão pelo `KitDefaults` (chave `Dialog`).
   *
   * @example
   * slots={{ header: ({ renderTitle, renderDescription }) => (
   *   <>
   *     <div className="flex items-center gap-2">{renderTitle()}<Badge>Rascunho</Badge></div>
   *     {renderDescription()}
   *   </>
   * ) }}
   */
  slots?: Slots<{ header: DialogHeaderSlot }>;
}

/** As partes do Dialog que aceitam classe em `classNames`. */
export const dialogParts = [
  "backdrop",
  "background",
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
    when: "A alça do sheet está sendo arrastada (a altura e, abaixo da altura compacta, a posição seguem o ponteiro).",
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
export const dialogResponsiveProps = ["size", "closable", "titleHidden"] as const;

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
 * padrão): arrastar a alça para cima maximiza; para baixo fecha. Maximizado,
 * descer encolhe até a altura compacta (do conteúdo ou da `DialogFold`) e
 * depois desliza: soltar abaixo dela (ou num arremesso para baixo) fecha num
 * gesto só, acima dela volta ao compacto. Tocar na alça (ou Enter/Espaço)
 * alterna maximizar.
 * `fullscreen` ocupa a tela inteira em qualquer tamanho, ou só no celular com
 * `"mobile"`; em tela cheia não há sheet.
 *
 * O `hide` e os valores por breakpoint do corpo e do rodapé seguem a tela;
 * com `breakpointsOf="container"`, a largura da caixa (ou do sheet), como o
 * `Card`. A caixa abre em portal: não herda o contêiner do painel de onde foi
 * aberta. O Dialog não tem `hide`: ele é
 * aberto e fechado, não escondido. O `size` aceita valor por breakpoint
 * (`dialogResponsiveProps`), sempre pela tela; o `closable`, pela tela ou, com
 * `breakpointsOf="container"`, pela caixa.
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
    headingLevel,
    children,
    actions,
    onSubmit,
    closable = true,
    titleHidden = false,
    background,
    maximized: maximizedValue,
    defaultMaximized = false,
    onMaximizedChange,
    confirmOnClose = false,
    size = "md",
    fullscreen = false,
    mobile = "sheet",
    persistent = false,
    loading = false,
    role = "dialog",
    className,
    classNames,
    slots,
    breakpointsOf,
    ref,
    ...popupRest
  } = useKitDefaults("Dialog", allProps, { size: "md", closable: true });
  const [popup, setPopup] = useScopeElement(ref);
  // O último gesto da pessoa decide o foco inicial (aberto por toque, o
  // teclado do celular não sobe sozinho).
  useEffect(trackInteractionType, []);
  const asContainer = breakpointsOf === "container";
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
  const state = useDialogOpen({
    open,
    setOpen,
    mobileBreakpoint,
    persistent,
    loading,
    confirmOnClose,
    maximizedValue,
    defaultMaximized,
    onMaximizedChange,
  });
  const { refusal, setConfirming } = state;
  useTitleGuard(open, popup, titleId, slots?.header !== undefined);

  const isFullscreen = fullscreen === true || (fullscreen === "mobile" && state.isMobile);
  const isSheet = state.isMobile && mobile === "sheet" && !isFullscreen;
  // Fechar explícito: não pergunta, como o Cancelar. O maximizar só existe no sheet.
  const controls: DialogControls = {
    close: () => setOpen(false),
    sheet: isSheet,
    maximized: isSheet && state.maximized,
    expanding: isSheet && state.expanding,
    setMaximized: (next) => {
      if (isSheet) state.setMaximized(next);
    },
  };
  const frame: DialogFrameProps = {
    trigger: trigger && withOpenOnClick(trigger, () => setOpen(true), open),
    open,
    onOpenChange: state.handleOpenChange,
    onOpenChangeComplete,
    role,
    popupProps: {
      ...withRefusalProps(popupRest, refusal.popupProps),
      "aria-busy": loading || undefined,
    },
    popupRef: setPopup,
    className: cn(asContainer && "@container", refusal.className, className),
    classNames,
    title,
    titleId,
    description,
    headingLevel,
    headerSlot: slots?.header,
    closable: closable !== false,
    closeClasses: closableClasses(closable, asContainer ? "container" : "screen", mobileBreakpoint),
    titleClasses: titleHiddenClasses(titleHidden, {
      scope: asContainer ? "container" : "screen",
      mobileBreakpoint,
      collapsible: !hasContent(description) && slots?.header === undefined,
    }),
    background,
    loading,
    body: typeof children === "function" ? children(controls) : children,
    footer: typeof actions === "function" ? actions(controls) : actions,
    // A caixa (ou o sheet) é o contêiner dos breakpoints do conteúdo só por
    // opt-in; sem ele, a tela (o portal sai de qualquer contêiner em volta). O
    // provider fica sempre montado: trocar a prop não remonta o conteúdo.
    wrap: (content) => (
      <ResponsiveScopeProvider scope={asContainer ? "container" : "screen"} container={popup}>
        <DialogControlsContext.Provider value={controls}>
          <DialogForm onSubmit={onSubmit} loading={loading} controls={controls}>
            {content}
          </DialogForm>
        </DialogControlsContext.Provider>
      </ResponsiveScopeProvider>
    ),
    // Só existe com `confirmOnClose`: a confirmação não tem, então não se repete.
    discardConfirmation: confirmOnClose !== false && (
      <DiscardConfirmation
        open={state.confirming}
        onOpenChange={setConfirming}
        onDiscard={() => {
          setConfirming(false);
          setOpen(false);
        }}
      />
    ),
  };

  if (isSheet) {
    return (
      <DialogSheet
        {...frame}
        maximized={state.maximized}
        onMaximizedChange={state.setMaximized}
        actionsRef={state.actionsRef}
        onHandleDismiss={state.dismissFromHandle}
        onExpandingChange={state.setExpanding}
      />
    );
  }
  return <DialogBox {...frame} fullscreen={isFullscreen} sizeClassName={sizeClassName} />;
}

/**
 * Em dev, com `slots.header`: aberto, o diálogo sem o título do kit (o
 * `renderTitle` do slot) nem `aria-label` fica sem nome acessível, e avisa.
 */
function useTitleGuard(
  open: boolean,
  popup: HTMLElement | null,
  titleId: string,
  slotted: boolean,
) {
  useEffect(() => {
    if (!open || !popup || !slotted) return;
    if (popup.hasAttribute("aria-label") || document.getElementById(titleId)) return;
    warnOnce(
      "Dialog: o `slots.header` não desenhou o título do kit, e o diálogo ficou sem nome acessível. Chame `renderTitle()` (ou `renderDefault()`) no slot, ou passe `aria-label`.",
    );
  }, [open, popup, titleId, slotted]);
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
