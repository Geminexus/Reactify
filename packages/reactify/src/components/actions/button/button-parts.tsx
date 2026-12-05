import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type PointerEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";

import { Tooltip } from "../../overlay/tooltip/tooltip";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";

/*
 * Peças internas do `Button`: o motivo do desabilitado, o sucesso que volta
 * sozinho e o conteúdo carregando. Nada daqui sai pela raiz do pacote.
 */

/**
 * Altura de cada tamanho de botão com texto (a do celular e a de mesa): a
 * `height` vai no `Button`, a `minHeight` em quem se alinha a ele (o início
 * da `ActionBar`). Uma tabela só: mudar a altura de um tamanho muda os dois.
 */
export const buttonHeights = {
  sm: { height: "h-8", minHeight: "min-h-8" },
  md: { height: "h-11 sm:h-9", minHeight: "min-h-11 sm:min-h-9" },
  lg: { height: "h-12 sm:h-10", minHeight: "min-h-12 sm:min-h-10" },
} as const;

/** Quanto tempo o sucesso fica à vista antes de o botão voltar ao normal. */
export const SUCCESS_VISIBLE_MS = 1600;

/**
 * O sucesso à vista: aparece quando `success` está em `true` e não há
 * `loading`, e some sozinho `SUCCESS_VISIBLE_MS` depois de aparecer, chamando
 * o `onEnd`. Só a subida do próprio `success` (de `false` para `true`) rearma:
 * um novo ciclo de `loading` com `success` parado em `true` não o mostra de
 * novo (o segundo envio pode ter falhado). O sucesso que chega durante o
 * carregando só começa a contar quando aparece; o que já está à vista
 * termina quando um novo `loading` começa (chama o `onEnd` e não volta).
 */
export function useSuccessVisible(
  success: boolean,
  loading: boolean,
  onEnd: (() => void) | undefined,
): boolean {
  // `"loading"`: o sucesso à vista foi encerrado por um novo carregando.
  const [ended, setEnded] = useState<false | "timer" | "loading">(false);
  const [previous, setPrevious] = useState(success);
  const [previousLoading, setPreviousLoading] = useState(loading);
  if (previous !== success) {
    // Cada novo `true` recomeça: o fim do anterior não vale mais.
    setPrevious(success);
    setPreviousLoading(loading);
    setEnded(false);
  } else if (previousLoading !== loading) {
    setPreviousLoading(loading);
    // Estava à vista no render anterior: o novo carregando o encerra.
    if (loading && success && !previousLoading && !ended) setEnded("loading");
  }
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  });
  useEffect(() => {
    if (ended === "loading") onEndRef.current?.();
  }, [ended]);
  const visible = success && !loading && !ended;
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setEnded("timer");
      onEndRef.current?.();
    }, SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [visible]);
  return visible;
}

type ButtonElement = ReactElement<{ onPointerUp?: PointerEventHandler<HTMLElement> }>;

/**
 * O tooltip do motivo, controlado. Abre no mouse e no foco (como todo
 * tooltip) e também no toque, onde não há hover: o Base UI barra o
 * `click`, o `pointerdown` e as teclas do botão desabilitado, mas deixa
 * passar o `pointerup`. O toque fora fecha. Serve também ao item com motivo
 * do `ButtonToggle`.
 */
export function ReasonTooltip({ reason, children }: { reason: string; children: ButtonElement }) {
  const [open, setOpen] = useState(false);
  const trigger = cloneElement(children, {
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      children.props.onPointerUp?.(event);
      if (event.pointerType !== "mouse") setOpen(true);
    },
  });
  return (
    // `text-balance`: o motivo longo quebra em linhas parelhas, sem viúva.
    <Tooltip content={reason} open={open} onOpenChange={setOpen} className="text-meta text-balance">
      {trigger}
    </Tooltip>
  );
}

/**
 * Props do item com motivo num grupo com setas (`ButtonToggle`, `ChipGroup`):
 * a descrição ("Indisponível: <motivo>", da `ReasonItem`) e o
 * `data-disabled`, que tira o hover. Sem `aria-disabled`, de propósito: no
 * Base UI 1.9.0, o composite do `ToggleGroup` pula nas setas (e nas pontas,
 * `Home`/`End` e a volta) o item `aria-disabled`, porque o grupo não repassa
 * `disabledIndices`; o item com motivo precisa seguir alcançável para o
 * tooltip abrir no teclado. O estado vai na descrição, sempre presente, e
 * quem usa recusa a mudança no `onPressedChange`. Sem motivo, devolve nada.
 */
export function reasonItemProps(reason: string | undefined, reasonId: string) {
  if (reason === undefined) return {};
  return { "aria-describedby": reasonId, "data-disabled": "" };
}

/**
 * A cara do item com motivo num grupo: borda tracejada (o sinal que não é
 * cor, em toda variante) e, solto, o rótulo em `muted-foreground`, que passa
 * AA (sem `aria-disabled`, o `opacity-55` do desabilitado reprovaria). O
 * marcado mantém o tom dele.
 */
export function reasonItemClass(pressed: boolean): string {
  return cn(
    "cursor-not-allowed border-dashed border-input data-disabled:not-aria-busy:opacity-100",
    !pressed && "text-muted-foreground",
  );
}

/**
 * O item com motivo de um grupo: o tooltip do motivo (mouse, foco e toque) e
 * a descrição `sr-only` "Indisponível: <motivo>" (`unavailableReason` das
 * mensagens), ao lado do item.
 */
export function ReasonItem({
  reason,
  reasonId,
  children,
}: {
  reason: string;
  reasonId: string;
  children: ButtonElement;
}) {
  const { messages } = useKit();
  return (
    <>
      <ReasonTooltip reason={reason}>{children}</ReasonTooltip>
      <span id={reasonId} className="sr-only">
        {messages.unavailableReason(reason)}
      </span>
    </>
  );
}

/**
 * O botão com o que fica ao lado dele: o tooltip e a descrição do motivo do
 * desabilitado, e a região de anúncio do sucesso.
 */
export function ButtonSiblings({
  button,
  reason,
  reasonId,
  announcement,
}: {
  button: ButtonElement;
  reason: string | undefined;
  reasonId: string;
  announcement: string | undefined;
}) {
  return (
    <>
      {reason === undefined ? button : <ReasonTooltip reason={reason}>{button}</ReasonTooltip>}
      {/* O tooltip só existe aberto; a descrição acessível fica sempre. */}
      {reason !== undefined && (
        <span id={reasonId} className="sr-only">
          {reason}
        </span>
      )}
      {/* A região de anúncio fica fora do botão: dentro dele seria filho
          apresentacional e o leitor de tela não a anunciaria. */}
      {announcement !== undefined && (
        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>
      )}
    </>
  );
}

/**
 * Camadas do botão com estado de sucesso. A que entra usa a duração base e
 * `--ease-enter`; a que sai, a rápida e `--ease-exit` (sair é mais curto).
 * A que entra só começa na metade da saída: juntas, as duas camadas somariam
 * quase o dobro da opacidade no meio da troca e o rótulo pareceria duplicado.
 */
const layerClass =
  "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity";
const layerIn = "duration-(--duration-base) delay-[calc(var(--duration-fast)/2)] ease-enter";
const layerOut = "opacity-0 duration-(--duration-fast) ease-exit";

/**
 * Conteúdo de botão com estado de sucesso. O normal (ou carregando) e o
 * sucesso ocupam a mesma célula da grade, então a largura é a da maior camada
 * e não pula na troca. A camada inativa fica transparente e `aria-hidden`; a
 * ativa dá o nome ao botão (no `size="icon"`, o `aria-label` segue valendo).
 */
export function SuccessLayers({
  showSuccess,
  label,
  iconOnly,
  successClassName,
  children,
}: {
  showSuccess: boolean;
  label: string;
  iconOnly: boolean;
  successClassName?: string;
  children: ReactNode;
}) {
  const { icons } = useKit();
  return (
    <span className="grid">
      <span
        aria-hidden={showSuccess || undefined}
        className={cn(layerClass, showSuccess ? layerOut : layerIn)}
      >
        {children}
      </span>
      <span
        data-slot="button-success"
        aria-hidden={!showSuccess || undefined}
        className={cn(
          layerClass,
          showSuccess ? cn(layerIn, "motion-fade-in") : layerOut,
          successClassName,
        )}
      >
        {icons.check}
        {iconOnly ? null : label}
      </span>
    </span>
  );
}

const spinnerClass = "animate-spin motion-reduce:animate-none";

/** Um `<svg>` escrito direto (não um componente nem um `<span>` com o rótulo). */
function isSvgElement(node: ReactNode): boolean {
  return isValidElement(node) && node.type === "svg";
}

/**
 * Conteúdo do botão carregando. O `prependIcon` ou, sem ele, um `<svg>` que
 * seja o primeiro filho direto dá lugar ao indicador. Outro conteúdo (texto,
 * `<span>`, um componente de ícone) nunca sai: fica no lugar, transparente,
 * sob o indicador, e a largura e o nome acessível não mudam.
 *
 * `inline` (text e plain): sem caixa para dar forma ao botão, o indicador
 * sozinho não diz o que acontece; ele entra antes do rótulo, que segue visível.
 */
export function LoadingContent({
  children,
  inline,
  hasPrepend,
  append,
  spinnerClassName,
}: {
  children: ReactNode;
  inline: boolean;
  hasPrepend: boolean;
  append: ReactNode;
  spinnerClassName?: string;
}) {
  const [first, ...rest] = Children.toArray(children);
  if (hasPrepend || (inline && !isSvgElement(first))) {
    return (
      <>
        <KitIcon
          name="loading"
          data-slot="button-spinner"
          className={cn(spinnerClass, spinnerClassName)}
        />
        {children}
        {append}
      </>
    );
  }
  if (isSvgElement(first)) {
    return (
      <>
        <KitIcon
          name="loading"
          data-slot="button-spinner"
          className={cn(spinnerClass, spinnerClassName)}
        />
        {rest}
        {append}
      </>
    );
  }
  return (
    <>
      {/* `contents` não cria caixa: o `gap` do botão segue valendo. A cor
          transparente herdada esconde o texto mantendo a largura; `invisible`
          tiraria o rótulo do nome acessível. */}
      <span className="contents text-transparent">
        {children}
        {append}
      </span>
      <KitIcon
        name="loading"
        data-slot="button-spinner"
        className={cn(spinnerClass, "absolute inset-0 m-auto size-fit", spinnerClassName)}
      />
    </>
  );
}
