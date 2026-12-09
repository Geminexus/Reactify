import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Button } from "../../actions/button/button";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import { useAnnounce } from "../../../lib/announcer";
import { warnOnce } from "../../../lib/dev-warning";
import { errorDetail } from "../../../lib/error-detail";
import { useKit } from "../../../lib/kit-provider";
import { useInView } from "../../../lib/use-in-view";
import { cn } from "../../../lib/utils";
import type { ListBaseProps, ListLayout } from "./list";

// A antecipação da carga: meia altura do rolador abaixo da área visível.
// Geometria interna, não um tempo que a pessoa percebe (fica fora do `KitDefaults`).
const END_ROOT_MARGIN = "0px 0px 50% 0px";

// O que recebe o foco no item novo, quando o "Tentar de novo" some com ele.
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

// O cartão do esqueleto na grade: uma fileira só, com as colunas da lista. As
// fileiras implícitas ficam com altura zero e são cortadas.
const gridEndSkeletonClass = "auto-rows-[0] grid-rows-[auto] gap-y-0 overflow-hidden";

/** As props da rolagem infinita da `List`. */
export type ListEndProps = Pick<
  ListBaseProps<unknown>,
  "hasMore" | "onEndReached" | "loadingMore" | "loadMoreError" | "endLabel"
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
  const inView = useInView(sentinel, { rootMargin: END_ROOT_MARGIN, enabled: paged && hasMore });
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

  // O anúncio pela região viva do kit, na subida da carga e na do erro.
  const announce = useAnnounce();
  const announced = useRef({ loading: false, error: false });
  const loadingNow = paged && loadingMore;
  useEffect(() => {
    if (loadingNow && !announced.current.loading) announce(messages.loadingMore);
    if (hasError && !announced.current.error) {
      announce(detail ? `${messages.loadMoreFailed} ${detail}` : messages.loadMoreFailed);
    }
    announced.current = { loading: loadingNow, error: hasError };
  }, [loadingNow, hasError, detail, announce, messages]);

  // O foco do "Tentar de novo" que sumiu: guarda quantos itens havia e, quando
  // a carga termina, vai ao primeiro item novo focável, ao botão do erro que
  // voltou ou, sem nenhum, ao `ul`.
  const listRef = useRef<HTMLElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef(count);
  useLayoutEffect(() => {
    countRef.current = count;
  });
  const pendingFocus = useRef<number | null>(null);
  useEffect(() => {
    const from = pendingFocus.current;
    if (from === null || loadingMore) return;
    pendingFocus.current = null;
    const retry = hasError ? endRef.current?.querySelector<HTMLElement>("button") : null;
    const list = listRef.current;
    const fresh = list?.children[from]?.querySelector<HTMLElement>(FOCUSABLE);
    (retry ?? fresh ?? list)?.focus();
  }, [loadingMore, hasError, count]);

  return {
    paged,
    hasMore,
    loadingMore,
    // Sem itens, o fim não aparece: a lista vazia já diz que não há nada.
    endLabel: count > 0 ? endLabel : false,
    onRetry: () => onEndReachedRef.current?.(),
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
      pendingFocus.current = countRef.current;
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
}: {
  end: ListEndState;
  layout: ListLayout;
  /** As classes da grade da lista (colunas), para o esqueleto em cartões. */
  gridClassName: string | undefined;
  className: string | undefined;
}) {
  const { messages } = useKit();
  const { loadingMore, endLabel } = end;
  if (!end.paged) return null;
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
      <Skeleton
        preset="list"
        rows={2}
        avatar={layout !== "simple"}
        aria-label={messages.loadingMore}
      />
    )
  ) : !end.hasMore && endLabel !== false ? (
    <p className="py-3 text-center text-meta text-muted-foreground">
      {endLabel ?? messages.listEnd}
    </p>
  ) : null;
  return (
    <>
      {/* A sentinela: fora do Tab e do leitor de tela, inerte no HTML do servidor. */}
      <div ref={end.setSentinel} aria-hidden className="h-px w-full" />
      {content && (
        <div
          ref={end.endRef}
          data-slot="list-end"
          data-loading={loadingMore || undefined}
          data-error={end.hasError || undefined}
          className={cn("mt-2", className)}
        >
          {content}
        </div>
      )}
    </>
  );
}
