import { Suspense, useContext, useLayoutEffect, useSyncExternalStore } from "react";
import type { ToasterProps as SonnerToasterProps } from "sonner";

import type { Responsive } from "./breakpoints";
import { warnOnce } from "./dev-warning";
import { lazyPart } from "./lazy-part";
import { isToastRequested, preloadSonner, subscribeToastRequest } from "./sonner-bridge";
import { useOptionalTheme } from "./theme";
import {
  registerToasterActionDuration,
  registerToasterActionPlacement,
  registerToasterHost,
  ToasterMountedContext,
} from "./toaster-mounted";
import { useResponsiveValue } from "./use-container-display";

export type ToastPosition = NonNullable<SonnerToasterProps["position"]>;

type OffsetValue = NonNullable<SonnerToasterProps["offset"]>;
type OffsetSides = { top: string; right: string; bottom: string; left: string };

export interface ToasterProps extends Omit<SonnerToasterProps, "position"> {
  /**
   * Onde os toasts aparecem, ou um valor por breakpoint da tela. Padrão:
   * `bottom-right`. Abaixo de 600px o toast ocupa a largura da tela e só o
   * lado de cima ou de baixo vale.
   *
   * @example position={{ base: "bottom-center", md: "top-center" }}
   */
  position?: Responsive<ToastPosition>;
  /**
   * Distância da borda livre da tela: o kit soma a casca (`--shell-top`,
   * `--shell-bottom`) e a área segura (`--shell-left`, `--shell-right`), então
   * o toast nunca fica sob a app bar nem sob a `BottomNav`. Número (px),
   * texto CSS ou um valor por lado. Padrão: 24px; abaixo de 600px, o
   * `mobileOffset` (padrão 16px).
   */
  offset?: SonnerToasterProps["offset"];
  /** Como `offset`, para telas abaixo de 600px. Padrão: 16px. */
  mobileOffset?: SonnerToasterProps["mobileOffset"];
  /**
   * Tempo na tela do toast com `action`, em ms: o maior entre este e o
   * `duration`. Padrão 8000. O `duration` da chamada sempre vence. Com mais de
   * um host montado vale o maior `actionDuration` entre eles; um valor menor
   * que o padrão de 8000 só vale se algum host o configurar.
   *
   * @example <KitProvider toaster={{ actionDuration: 10000 }}>
   */
  actionDuration?: number;
  /**
   * Onde fica o botão de ação do toast: `"start"` (padrão) no início, ou
   * `"end"` no fim da linha (à direita no LTR), abaixo da descrição. A opção
   * `actionPlacement` do `toast(...)` e a chave `Toast` dos padrões vencem este valor.
   *
   * @example <KitProvider toaster={{ actionPlacement: "end" }}>
   */
  actionPlacement?: "start" | "end";
}

// O que cobre cada borda quando não há casca publicando as variáveis.
const SIDE_INSET: Record<keyof OffsetSides, string> = {
  top: "var(--shell-top, env(safe-area-inset-top, 0px))",
  right: "var(--shell-right, env(safe-area-inset-right, 0px))",
  bottom: "var(--shell-bottom, env(safe-area-inset-bottom, 0px))",
  left: "var(--shell-left, env(safe-area-inset-left, 0px))",
};

const SIDES = Object.keys(SIDE_INSET) as (keyof OffsetSides)[];

const toCss = (value: string | number): string =>
  typeof value === "number" ? `${value}px` : value.trim() === "0" ? "0px" : value;

/**
 * Normaliza o `offset` do app (número, texto, objeto por lado ou ausente) e
 * soma a casca: o valor do app é o respiro a partir da borda livre.
 * Interno; exportado só para o teste.
 */
export function toasterOffset(
  offset: OffsetValue | undefined,
  fallback: string | number,
): OffsetSides {
  const result = {} as OffsetSides;
  for (const side of SIDES) {
    const raw =
      offset === undefined
        ? fallback
        : typeof offset === "object"
          ? (offset[side] ?? fallback)
          : offset;
    result[side] = `calc(${SIDE_INSET[side]} + ${toCss(raw)})`;
  }
  return result;
}

// O `Toaster` do sonner baixado sob demanda. Se o módulo não baixa (rede
// caiu, deploy trocou os arquivos), a falha não derruba o app: sai no console
// e o host não desenha nada.
const SonnerToaster = lazyPart<SonnerToasterProps>(() =>
  import("./sonner-view").then(
    (module) => module.SonnerView,
    (error: unknown) => {
      console.error("Toaster: não foi possível baixar o sonner; os toasts não aparecem.", error);
      return () => null;
    },
  ),
);

/**
 * Baixa o sonner e o `Toaster` dele antes do primeiro toast; depois disso, o
 * host desenha sem passar pelo `fallback` e o `toast()` vai direto ao sonner.
 * Interno: os testes chamam no `beforeAll`, para achar o toast logo depois do
 * `act`.
 */
export function preloadToaster(): Promise<void> {
  return Promise.all([preloadSonner(), SonnerToaster.preload()]).then(() => undefined);
}

const notRequested = () => false;

/**
 * O lado leve do host: registra o host, o `duration`, o `actionDuration` e o
 * `actionPlacement` e avisa do host duplicado desde a montagem, sem esperar o
 * sonner. Interno; vem antes do `return` do host para os layout effects
 * rodarem mesmo quando ele cala.
 */
function useToasterRegistration(
  mountedByProvider: boolean,
  { duration, actionDuration, actionPlacement }: ToasterProps,
) {
  // No efeito de layout: roda antes de qualquer efeito comum, então um
  // `toast()` disparado na montagem de um filho já encontra o host. Um host
  // de dentro do provider (que já monta o dele) não registra.
  useLayoutEffect(() => {
    if (mountedByProvider) return;
    return registerToasterHost(duration);
  }, [mountedByProvider, duration]);
  useLayoutEffect(() => {
    if (mountedByProvider) return;
    return registerToasterActionDuration(actionDuration);
  }, [mountedByProvider, actionDuration]);
  useLayoutEffect(() => {
    if (mountedByProvider) return;
    return registerToasterActionPlacement(actionPlacement);
  }, [mountedByProvider, actionPlacement]);
}

/**
 * O host do sonner com o tema do kit; o `Toaster` público e o provider o
 * usam. O sonner (o módulo e o `Toaster` dele) só é baixado no primeiro
 * `toast()`: até lá o host só registra. O toast pedido antes da carga não se
 * perde: o sonner o reaplica ao `Toaster` que se inscreve depois.
 */
export function ToasterHost(props: ToasterProps) {
  const mountedByProvider = useContext(ToasterMountedContext);
  useToasterRegistration(mountedByProvider, props);
  const requested = useSyncExternalStore(subscribeToastRequest, isToastRequested, notRequested);
  if (mountedByProvider) {
    warnOnce(
      "Toaster: o KitProvider já monta o Toaster; tire o seu ou passe `toaster={false}` ao KitProvider.",
    );
    return null;
  }
  if (!requested) return null;
  return <ToasterView {...props} />;
}

/** O `Toaster` do sonner com a posição, o respiro e o tema resolvidos. */
function ToasterView({
  position: positionProp = "bottom-right",
  offset,
  mobileOffset,
  actionDuration: _actionDuration,
  actionPlacement: _actionPlacement,
  ...props
}: ToasterProps) {
  const kitTheme = useOptionalTheme()?.resolvedTheme;
  // O sonner escolhe a lista e o lado da animação pelo `position`: muda a
  // árvore, então resolve por JS, pela tela (o host fica fora de todo contêiner).
  const position =
    useResponsiveValue<ToastPosition>(positionProp, {
      fallback: "bottom-right",
      label: "Toaster.position",
    }) ?? "bottom-right";
  return (
    <Suspense fallback={null}>
      <SonnerToaster
        {...props}
        position={position}
        offset={toasterOffset(offset, 24)}
        mobileOffset={toasterOffset(mobileOffset, 16)}
        theme={props.theme ?? kitTheme ?? "system"}
      />
    </Suspense>
  );
}
