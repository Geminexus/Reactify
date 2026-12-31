import { useEffect, useState, type ComponentPropsWithRef, type ReactNode } from "react";

import { useAnnounce } from "../../../lib/announcer";
import {
  mergeSlotProps,
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { textOf } from "../../../lib/item-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Spinner, type SpinnerProps } from "../spinner/spinner";

/**
 * As partes da `LoadingOverlay` que aceitam classe em `classNames`: `content`
 * (o conteúdo coberto), `overlay` (o véu), `indicator` (o indicador com o
 * texto) e `label` (o texto).
 */
export const loadingOverlayParts = ["content", "overlay", "indicator", "label"] as const;
export type LoadingOverlayPart = (typeof loadingOverlayParts)[number];

/** Os atributos `data-*` estáveis da `LoadingOverlay`. */
export const loadingOverlayStates = [
  {
    part: "root",
    attr: "data-loading",
    when: "O véu está à vista (`loading`, depois do `delay`).",
  },
  {
    part: "root",
    attr: "data-fullscreen",
    when: "O véu cobre a tela inteira (`fullscreen`).",
  },
] as const satisfies readonly StateAttribute<LoadingOverlayPart | "root">[];

/** O estado que a função de `classNames` recebe (os nomes dos `data-*`). */
export interface LoadingOverlayClassState {
  loading: boolean;
  fullscreen: boolean;
}

/** As subpeças do kit que a `LoadingOverlay` desenha, para o `slotProps`. */
export interface LoadingOverlaySlotProps {
  /** O indicador: `size` e `color` do `Spinner` (padrão `lg`). */
  spinner: Pick<SpinnerProps, "size" | "color" | "className" | "classNames">;
}

export interface LoadingOverlayProps
  extends Omit<ComponentPropsWithRef<"div">, "className" | "children">, KitCommonProps {
  /** O conteúdo que o véu cobre. Segue no lugar, sem mudar de tamanho. */
  children?: ReactNode;
  /**
   * Em andamento: o véu cobre o conteúdo, que fica inerte (sem foco nem
   * clique) e com `aria-busy`. Padrão: `false`.
   */
  loading?: boolean | undefined;
  /**
   * O que está em andamento ("Salvando o pedido"). Aparece sob o indicador e
   * é o que o leitor de tela ouve. Sem ele, só o indicador aparece e o
   * leitor de tela ouve o "Carregando" do idioma.
   */
  label?: ReactNode;
  /**
   * Espera, em milissegundos, antes de o véu aparecer: a operação que termina
   * antes disso não pisca a tela. Padrão: `200`. `0` mostra na hora.
   */
  delay?: number | undefined;
  /**
   * O véu. `scrim` (padrão): o fundo da superfície a 85%, o conteúdo segue
   * visível por baixo. `blur`: o mesmo véu com o conteúdo desfocado.
   * `opaque`: cobre o conteúdo por inteiro.
   */
  backdrop?: "scrim" | "blur" | "opaque" | undefined;
  /**
   * Cobre a tela inteira (fixo na janela), no lugar de só o conteúdo: para a
   * operação que trava o app todo. Padrão: `false`.
   */
  fullscreen?: boolean | undefined;
  /** O indicador no lugar do `Spinner` (um `Progress`, uma ilustração). */
  indicator?: ReactNode;
  /** Classes da raiz; vencem as do kit no merge. */
  className?: string | undefined;
  /** Classes por parte (`loadingOverlayParts`); a função recebe o estado. */
  classNames?: ClassNames<LoadingOverlayPart, LoadingOverlayClassState> | undefined;
  /** Props das subpeças do kit (`LoadingOverlaySlotProps`): `spinner`. */
  slotProps?: SlotProps<LoadingOverlaySlotProps> | undefined;
}

/**
 * O véu à vista: sobe só depois de `delay` ms seguidos de `loading` (também
 * quando a peça já monta carregando) e desce na hora.
 */
function useDelayedLoading(loading: boolean, delay: number): boolean {
  const [elapsed, setElapsed] = useState(false);
  useEffect(() => {
    if (!loading || delay <= 0) return;
    const timer = setTimeout(() => setElapsed(true), delay);
    return () => {
      clearTimeout(timer);
      setElapsed(false);
    };
  }, [loading, delay]);
  return loading && (delay <= 0 || elapsed);
}

const backdropClasses = {
  scrim: "bg-surface/85",
  blur: "bg-surface/60 backdrop-blur-sm",
  opaque: "bg-surface",
} as const;

/**
 * O véu de carregamento sobre um trecho da tela: enquanto `loading`, cobre o
 * conteúdo com o indicador no meio, e o conteúdo fica inerte. O conteúdo não
 * sai do lugar nem muda de tamanho, então nada pula quando a operação
 * termina. O véu espera o `delay` antes de aparecer, entra na duração base e
 * sai na rápida; o leitor de tela ouve o `label` uma vez.
 *
 * Para a primeira carga de uma região (ainda sem conteúdo), use o `Skeleton`
 * ou o `QueryState`; para um botão que espera, o `loading` do `Button`.
 *
 * @example
 * <LoadingOverlay loading={saving} label="Salvando o pedido">
 *   <OrderForm />
 * </LoadingOverlay>
 */
export function LoadingOverlay(props: LoadingOverlayProps) {
  const {
    children,
    loading = false,
    label,
    delay = 200,
    backdrop = "scrim",
    fullscreen = false,
    indicator,
    className,
    classNames,
    slotProps,
    ...rest
  } = useKitDefaults("LoadingOverlay", props);
  const { messages } = useKit();
  const visible = useDelayedLoading(loading, delay);
  const spoken = textOf(label, undefined, undefined) ?? messages.loading;
  // O anúncio sai pela região viva do kit, no passo em que o véu aparece.
  const announce = useAnnounce();
  useEffect(() => {
    if (visible) announce(spoken);
    // Só a subida anuncia: o texto que muda no meio não repete.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, announce]);
  const state: LoadingOverlayClassState = { loading: visible, fullscreen };
  const part = (name: LoadingOverlayPart) => resolvePartClass(classNames?.[name], state);
  const hasLabel = label !== undefined && label !== null && label !== false && label !== "";
  return (
    <div
      {...rest}
      data-slot="loading-overlay"
      data-loading={visible || undefined}
      data-fullscreen={fullscreen || undefined}
      aria-busy={loading || undefined}
      className={cn("relative isolate", className)}
    >
      <div
        data-slot="loading-overlay-content"
        // Inerte desde o início da operação, e não só com o véu à vista: no
        // intervalo do `delay`, um segundo clique repetiria o envio.
        inert={loading || undefined}
        className={part("content")}
      >
        {children}
      </div>
      <div
        data-slot="loading-overlay-overlay"
        aria-hidden
        className={cn(
          "z-10 flex items-center justify-center rounded-[inherit] p-4",
          fullscreen ? "fixed inset-0 z-50" : "absolute inset-0",
          backdropClasses[backdrop],
          // Entra na base com a curva de entrada; sai na rápida com a de saída.
          // A visibilidade troca no fim da saída, para o fade aparecer.
          "transition-[opacity,visibility] motion-reduce:transition-none",
          visible
            ? "visible opacity-100 duration-(--duration-base) ease-(--ease-enter)"
            : "pointer-events-none invisible opacity-0 duration-(--duration-fast) ease-(--ease-exit)",
          part("overlay"),
        )}
      >
        <div
          data-slot="loading-overlay-indicator"
          className={cn(
            "flex max-w-full flex-col items-center gap-3 text-center text-foreground",
            part("indicator"),
          )}
        >
          {indicator ?? (
            <Spinner
              {...mergeSlotProps<LoadingOverlaySlotProps["spinner"]>(
                { size: "lg" },
                slotProps?.spinner,
              )}
              // O anúncio é o da região viva; o indicador é só o desenho.
              label={null}
            />
          )}
          {hasLabel && (
            <span
              data-slot="loading-overlay-label"
              className={cn("text-ui text-pretty wrap-anywhere", part("label"))}
            >
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
