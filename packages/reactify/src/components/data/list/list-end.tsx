import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import { useAnnounce, useAnnounceWhenSlow } from "../../../lib/announcer";
import { warnOnce } from "../../../lib/dev-warning";
import { errorDetail } from "../../../lib/error-detail";
import { useKit } from "../../../lib/kit-provider";
import { useInView } from "../../../lib/use-in-view";
import { cn } from "../../../lib/utils";
import { hasContent, mergeSlotProps, renderSlot, type Slot } from "../../../lib/customization";
import type { ListBaseProps, ListEndSlotVars, ListLayout, ListSlotProps } from "./list";

// A antecipação da carga: meia altura do rolador abaixo da área visível.
// Geometria interna, não um tempo que a pessoa percebe (fica fora do `KitDefaults`).
const END_ROOT_MARGIN = "0px 0px 50% 0px";

// O que recebe o foco no item novo, quando o "Tentar de novo" some com ele.
const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

// O cartão do esqueleto na grade: uma fileira só, com as colunas da lista. As
// fileiras implícitas ficam com altura zero e são cortadas.
const gridEndSkeletonClass = "auto-rows-[0] grid-rows-[auto] gap-y-0 overflow-hidden";

/** As props da rolagem infinita da `List`. */
export type ListEndProps = Pick<
  ListBaseProps<unknown>,
  "hasMore" | "onEndReached" | "loadingMore" | "loadMoreError" | "endLabel" | "scrollRoot"
>;

// A rolagem infinita: observa a sentinela, chama `onEndReached` uma vez por
// estado, anuncia a carga e o erro e devolve o foco quando o "Tentar de novo"
// some com ele. `count` é a quantidade de itens.
export function useListEnd(props: ListEndProps, count: number) {
  const { onEndReached, loadMoreError, endLabel } = props;
  const paged = onEndReached !== undefined;
  const hasMore = props.hasMore === true;
  const loadingMore = props.loadingMore === true;
  if (
    !paged &&
    (props.hasMore !== undefined || props.loadingMore !== undefined || loadMoreError != null)
  ) {
    warnOnce(
      "List: `hasMore`, `loadingMore` e `loadMoreError` são da rolagem infinita e só valem com `onEndReached`; sem ela nada carrega no fim. Passe `onEndReached` (a função que carrega a próxima parte).",
    );
  }
  const { messages } = useKit();
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
  // Sem `scrollRoot`, o rolador da casca (ou a tela); com ele, o rolador próprio.
  const inView = useInView(sentinel, {
    root: props.scrollRoot,
    rootMargin: END_ROOT_MARGIN,
    enabled: paged && hasMore,
  });
  const hasError = paged && loadMoreError != null;
  const detail = hasError ? errorDetail(loadMoreError) : undefined;
  const canLoad = paged && hasMore && !loadingMore && !hasError;
  // A sentinela some fora do ramo de sucesso: o último valor do `useInView` não conta.
  const reached = inView && sentinel !== null;

  // Chamada única por estado: só quando a assinatura muda. O `StrictMode`
  // repete o efeito com a mesma assinatura e não chama de novo.
  const onEndReachedRef = useRef(onEndReached);
  useLayoutEffect(() => {
    onEndReachedRef.current = onEndReached;
  });
  const signatureRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const signature = `${reached}|${canLoad}|${count}`;
    if (signature === signatureRef.current) return;
    signatureRef.current = signature;
    if (reached && canLoad) onEndReachedRef.current?.();
  }, [reached, canLoad, count]);

  // O anúncio pela região viva do kit. A carga só fala quando demora (a
  // página rápida fica muda); o erro fala ao aparecer e de novo quando uma
  // nova tentativa termina e ele continua.
  const loadingNow = paged && loadingMore;
  useAnnounceWhenSlow(loadingNow, messages.loadingMore);
  const announce = useAnnounce();
  const previous = useRef({ loading: false, error: false });
  useEffect(() => {
    const failedAgain = hasError && previous.current.loading && !loadingNow;
    if (hasError && (!previous.current.error || failedAgain)) {
      announce(detail ? `${messages.loadMoreFailed} ${detail}` : messages.loadMoreFailed);
    }
    previous.current = { loading: loadingNow, error: hasError };
  }, [loadingNow, hasError, detail, announce, messages]);

  // O foco do "Tentar de novo" que sumiu: guarda quantos itens havia e vai ao
  // botão do erro que voltou, ao primeiro item novo focável ou, depois de uma
  // carga que terminou sem item novo, ao `ul`. O erro que some sem carga
  // ainda não decide: espera a carga começar e terminar.
  const listRef = useRef<HTMLElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef(count);
  useLayoutEffect(() => {
    countRef.current = count;
  });
  const pendingFocus = useRef<{ from: number; loaded: boolean } | null>(null);
  useEffect(() => {
    const pending = pendingFocus.current;
    if (pending === null) return;
    if (loadingMore) {
      pending.loaded = true;
      return;
    }
    // O botão que pediu a carga segue na tela com o foco ("Carregar mais"):
    // o foco fica onde está.
    const area = endRef.current;
    const active = area?.ownerDocument.activeElement;
    if (area && active && active !== area.ownerDocument.body && area.contains(active)) {
      pendingFocus.current = null;
      return;
    }
    const list = listRef.current;
    const retry = hasError ? endRef.current?.querySelector<HTMLElement>("button") : null;
    const fresh =
      count > pending.from
        ? list?.children[pending.from]?.querySelector<HTMLElement>(FOCUSABLE)
        : null;
    const target = retry ?? fresh ?? (pending.loaded ? list : null);
    if (!target) return;
    pendingFocus.current = null;
    target.focus();
  }, [loadingMore, hasError, count]);

  return {
    paged,
    hasMore,
    loadingMore,
    // Sem itens, o fim não aparece: a lista vazia já diz que não há nada.
    endLabel: count > 0 ? endLabel : false,
    onRetry: () => onEndReachedRef.current?.(),
    error: loadMoreError,
    // O `retry` do slot: se o foco está na área do fim, volta ao item novo
    // (ou à lista) quando o botão some.
    retry: () => {
      const area = endRef.current;
      if (area && area.contains(area.ownerDocument.activeElement)) {
        pendingFocus.current = { from: countRef.current, loaded: false };
      }
      onEndReachedRef.current?.();
    },
    // O anel de foco do kit no `ul`, quando recebe o foco devolvido.
    listClassName: paged ? "outline-none focus-visible:focus-outline-inset" : undefined,
    /** O que vai no `ul`/`ol`: `aria-busy` e o alvo do foco devolvido. */
    listProps: {
      "aria-busy": (paged && loadingMore) || undefined,
      // Recebe o foco quando o "Tentar de novo" some e não há item novo focável.
      tabIndex: paged ? -1 : undefined,
      ref: (node: HTMLElement | null) => {
        listRef.current = node;
      },
    },
    hasError,
    detail,
    setSentinel,
    endRef,
    focusAfterRetry: () => {
      pendingFocus.current = { from: countRef.current, loaded: false };
    },
  };
}

// O "Tentar de novo" da área do fim. Ao sair do DOM com o foco, avisa a lista
// para devolvê-lo: a limpeza do efeito de layout roda antes de o nó sair.
function EndRetry({
  loading,
  onRetry,
  onRemovedWithFocus,
}: {
  loading: boolean;
  onRetry: () => void;
  onRemovedWithFocus: () => void;
}) {
  const { messages } = useKit();
  const ref = useRef<HTMLButtonElement | null>(null);
  const onRemovedRef = useRef(onRemovedWithFocus);
  useLayoutEffect(() => {
    onRemovedRef.current = onRemovedWithFocus;
  });
  useLayoutEffect(() => {
    const button = ref.current;
    return () => {
      if (button && button.ownerDocument.activeElement === button) onRemovedRef.current();
    };
  }, []);
  return (
    <Button
      ref={ref}
      variant="outlined"
      color="neutral"
      size="sm"
      loading={loading}
      onClick={onRetry}
    >
      {messages.retry}
    </Button>
  );
}

/** O estado da rolagem infinita que a `ListEnd` desenha. */
export type ListEndState = ReturnType<typeof useListEnd>;

// A sentinela e a área do fim (parte `end`): o erro (com o botão em `loading`
// enquanto carrega de novo), o esqueleto ou o `endLabel`.
export function ListEnd({
  end,
  layout,
  gridClassName,
  className,
  slot,
  slotProps,
}: {
  end: ListEndState;
  layout: ListLayout;
  /** As classes da grade da lista (colunas), para o esqueleto em cartões. */
  gridClassName: string | undefined;
  className: string | undefined;
  /** O slot `end` da `List`. */
  slot?: Slot<ListEndSlotVars>;
  /** O `slotProps.end` da `List`. */
  slotProps?: Partial<ListSlotProps["end"]>;
}) {
  const { messages } = useKit();
  const { loadingMore, endLabel } = end;
  if (!end.paged) return null;
  // A área do fim: o kit vence no `data-slot`, nos estados e na `ref`.
  const area = (content: ReactNode) => (
    <div
      {...mergeSlotProps<ListSlotProps["end"]>({ className: cn("mt-2", className) }, slotProps)}
      ref={end.endRef}
      data-slot="list-end"
      data-loading={loadingMore || undefined}
      data-error={end.hasError || undefined}
    >
      {content}
    </div>
  );
  const content = end.hasError ? (
    <div className="flex flex-col items-center gap-2 py-3 text-center">
      <div>
        <p className="text-body">{messages.loadMoreFailed}</p>
        {end.detail && <p className="text-meta text-muted-foreground">{end.detail}</p>}
      </div>
      <EndRetry
        loading={loadingMore}
        onRetry={end.onRetry}
        onRemovedWithFocus={end.focusAfterRetry}
      />
    </div>
  ) : loadingMore ? (
    gridClassName !== undefined ? (
      <div aria-hidden className={cn(gridClassName, gridEndSkeletonClass)}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    ) : (
      // Mudo: quem fala é o anúncio da carga, não a região do `Skeleton`.
      <div aria-hidden>
        <Skeleton preset="list" rows={2} avatar={layout !== "simple"} />
      </div>
    )
  ) : !end.hasMore && endLabel !== false ? (
    <p className="py-3 text-center text-meta text-muted-foreground">
      {endLabel ?? messages.listEnd}
    </p>
  ) : null;
  // A sentinela: fora do Tab e do leitor de tela, inerte no HTML do servidor.
  const sentinel = <div ref={end.setSentinel} aria-hidden className="h-px w-full" />;
  if (slot === undefined) {
    return (
      <>
        {sentinel}
        {content && area(content)}
      </>
    );
  }
  // Com slot, o padrão (`renderDefault`) é o conteúdo de sempre e liga a
  // sentinela (a carga automática), que fica fora da área, como sem slot. O
  // que o slot desenha fica dentro da área do fim, onde o foco é devolvido.
  let usesDefault = false;
  const rendered = renderSlot(
    slot,
    {
      loadingMore,
      error: end.hasError ? end.error : undefined,
      retry: end.retry,
      hasMore: end.hasMore,
    },
    () => {
      usesDefault = true;
      return content;
    },
  );
  return (
    <>
      {usesDefault && sentinel}
      {hasContent(rendered) && area(rendered)}
    </>
  );
}
