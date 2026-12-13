import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import { useAnnounce, useAnnounceWhenSlow } from "../../../lib/announcer";
import { warnOnce } from "../../../lib/dev-warning";
import { errorDetail } from "../../../lib/error-detail";
import { useKit } from "../../../lib/kit-provider";
import { useInView } from "../../../lib/use-in-view";
import { cn } from "../../../lib/utils";
import { hasContent, mergeSlotProps, renderSlot, type Slot } from "../../../lib/customization";
import { isThenable } from "../../../lib/is-thenable";
import type { ListEndSlotVars, ListLayout, ListSlotProps } from "./list";
import { useScrollAnchor } from "./list-anchor";

// A antecipação padrão da carga: meia altura do rolador além da área visível.
// Geometria interna, não um tempo que a pessoa percebe (fica fora do `KitDefaults`).
const DEFAULT_LOAD_AHEAD = 0.5;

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

/**
 * As props da rolagem infinita, nos dois sentidos, comuns à `List` e à
 * `DataTable` (o mesmo motor, `useListEnd`).
 */
export interface ListEndProps {
  /**
   * O rolador da lista quando não é o `main` da casca nem a tela (painel com
   * rolagem, corpo de um `Dialog`): com ele, a carga antecipa pelo rolador
   * certo. Sem ele, num rolador próprio a lista carrega quando a borda aparece.
   *
   * @example
   * const [panel, setPanel] = useState<HTMLDivElement | null>(null);
   * <div ref={setPanel} className="overflow-auto"><List scrollRoot={panel} … /></div>
   */
  scrollRoot?: Element | null | undefined;
  /** Há mais itens para carregar no fim (rolagem infinita). Use com `onEndReached`. */
  hasMore?: boolean | undefined;
  /**
   * Chamada quando o fim da lista chega a `loadAhead` do rolador da área
   * visível, com `hasMore` e sem carga em voo (de nenhuma das bordas) nem
   * `loadMoreError`. É chamada no máximo uma vez por estado: de novo só
   * quando algo muda (o fim sai e volta à vista, uma carga termina, o erro
   * some, `items` cresce). O "Tentar de novo" do erro também a chama.
   *
   * Uma página por vez: devolvendo uma promessa (o `fetchNextPage` do
   * TanStack Query, direto), o kit a guarda como carga em voo até ela
   * terminar, mesmo sem `loadingMore`, e nenhuma borda pede outra no meio
   * (sem rajada na rolagem rápida, sem cancelar a página em voo).
   *
   * @example
   * <List label="Pedidos" items={pages.items} render={toItem}
   *   hasMore={pages.hasMore} onEndReached={pages.loadMore}
   *   loadingMore={pages.loading} loadMoreError={pages.error} />
   */
  onEndReached?: (() => void | PromiseLike<unknown>) | undefined;
  /** Carregando a próxima parte: esqueleto no fim e `aria-busy` na lista. */
  loadingMore?: boolean | undefined;
  /**
   * Falha ao carregar a próxima parte: o aviso no fim, com o texto do
   * `errorDetail` e o botão "Tentar de novo" (`messages.retry`), que chama
   * `onEndReached`. `null` e `undefined` são "sem erro".
   */
  loadMoreError?: unknown;
  /**
   * O que aparece no fim quando `hasMore` é `false` (só com `onEndReached` e
   * algum item). Padrão: `messages.listEnd`. `false` não mostra nada.
   */
  endLabel?: ReactNode | false | undefined;
  /**
   * Há itens antes do primeiro (a lista começou no meio, depois de um salto
   * do `ScrollIndex`). Use com `onStartReached`.
   */
  hasPrevious?: boolean | undefined;
  /**
   * Chamada quando o começo da lista chega a `loadAhead` acima da área
   * visível, com `hasPrevious` e sem carga em voo. Mesmas regras do
   * `onEndReached` (uma vez por estado; promessa = carga em voo). Com ela, o
   * item do topo fica parado quando os anteriores entram acima (âncora de
   * rolagem do kit, que também vale no Safari) e a animação padrão passa a
   * ser só a entrada (`animate="enter"`).
   *
   * @example
   * <List label="Clientes" items={items} render={toItem}
   *   hasPrevious={query.hasPreviousPage} onStartReached={() => query.fetchPreviousPage()}
   *   hasMore={query.hasNextPage} onEndReached={() => query.fetchNextPage()} />
   */
  onStartReached?: (() => void | PromiseLike<unknown>) | undefined;
  /** Carregando a parte de antes: esqueleto no começo e `aria-busy` na lista. */
  loadingPrevious?: boolean | undefined;
  /**
   * Quanto antes da borda a carga começa. Número: fração da altura do
   * rolador (`2` = duas telas antes). Texto: um comprimento do CSS
   * (`"800px"`). Padrão: `0.5` (meia tela).
   */
  loadAhead?: number | string | undefined;
  /**
   * O esqueleto na borda enquanto a parte carrega. `false`: a carga fica
   * invisível (o anúncio ao leitor de tela e o `aria-busy` seguem), para quem
   * carrega bem antes da borda com `loadAhead`. Padrão: `true`.
   */
  loadMoreSkeleton?: boolean | undefined;
}

// A margem do `IntersectionObserver` para cada borda, a partir do `loadAhead`.
function aheadMargin(loadAhead: number | string | undefined, edge: "start" | "end"): string {
  const ahead =
    typeof loadAhead === "string" ? loadAhead : `${(loadAhead ?? DEFAULT_LOAD_AHEAD) * 100}%`;
  return edge === "end" ? `0px 0px ${ahead} 0px` : `${ahead} 0px 0px 0px`;
}

type Edge = "start" | "end";
type EdgeCallback = (() => void | PromiseLike<unknown>) | undefined;

// A carga em voo pedida pelo kit: a promessa devolvida pelo callback de uma
// borda. Enquanto ela não termina, nenhuma borda pede outra parte.
function useInFlight() {
  const [inFlight, setInFlight] = useState<Edge | null>(null);
  // Na mesma renderização, as duas bordas à vista: só a primeira pede (o fim
  // tem a vez). A marca volta a zero a cada renderização, antes dos efeitos.
  const firedRef = useRef(false);
  const flyingRef = useRef(false);
  useLayoutEffect(() => {
    firedRef.current = false;
  });
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  // `byPerson`: o pedido da pessoa ("Tentar de novo"), que não disputa a vez
  // com a outra borda; só espera a promessa em voo.
  const run = (edge: Edge, callback: EdgeCallback, byPerson = false) => {
    if ((firedRef.current && !byPerson) || flyingRef.current || !callback) return;
    firedRef.current = true;
    const result = callback();
    if (!isThenable(result)) return;
    flyingRef.current = true;
    setInFlight(edge);
    const done = () => {
      flyingRef.current = false;
      if (mounted.current) setInFlight(null);
    };
    result.then(done, (error: unknown) => {
      done();
      warnOnce(
        `List: a promessa da carga de uma borda falhou (${String(error)}). Mostre o erro por \`loadMoreError\`; o kit não trata a rejeição.`,
      );
    });
  };
  return { inFlight, run };
}

// Observa a sentinela de uma borda e chama o callback uma vez por estado:
// só quando a assinatura muda. O `StrictMode` repete o efeito com a mesma
// assinatura e não chama de novo.
function useEdgeTrigger(
  sentinel: HTMLDivElement | null,
  options: { root: Element | null | undefined; margin: string; enabled: boolean },
  canLoad: boolean,
  count: number,
  fire: () => void,
) {
  const inView = useInView(sentinel, {
    root: options.root,
    rootMargin: options.margin,
    enabled: options.enabled,
  });
  // A sentinela some fora do ramo de sucesso: o último valor do `useInView` não conta.
  const reached = inView && sentinel !== null;
  const fireRef = useRef(fire);
  useLayoutEffect(() => {
    fireRef.current = fire;
  });
  const signatureRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const signature = `${reached}|${canLoad}|${count}`;
    if (signature === signatureRef.current) return;
    signatureRef.current = signature;
    if (reached && canLoad) fireRef.current();
  }, [reached, canLoad, count]);
}

// A rolagem infinita nos dois sentidos: observa as sentinelas, chama
// `onEndReached` e `onStartReached` uma vez por estado e uma parte por vez,
// segura o item do topo quando entram itens acima, anuncia a carga e o erro e
// devolve o foco quando o "Tentar de novo" some com ele. `count` é a
// quantidade de itens; `owner` nomeia a peça nos avisos de dev.
export function useListEnd(props: ListEndProps, count: number, owner = "List") {
  const { onEndReached, onStartReached, loadMoreError, endLabel } = props;
  const paged = onEndReached !== undefined;
  const twoWay = onStartReached !== undefined;
  const hasMore = props.hasMore === true;
  const hasPrevious = props.hasPrevious === true;
  warnEndMisuse(props, owner);
  const { messages } = useKit();
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
  const [startSentinel, setStartSentinel] = useState<HTMLDivElement | null>(null);
  const { inFlight, run } = useInFlight();
  const loadingMore = props.loadingMore === true || inFlight === "end";
  const loadingPrevious = props.loadingPrevious === true || inFlight === "start";
  // Uma parte por vez, das duas bordas juntas.
  const busy = loadingMore || loadingPrevious;
  const hasError = paged && loadMoreError != null;
  const detail = hasError ? errorDetail(loadMoreError) : undefined;
  const canLoad = paged && hasMore && !busy && !hasError;
  const onEndReachedRef = useRef(onEndReached);
  const onStartReachedRef = useRef(onStartReached);
  useLayoutEffect(() => {
    onEndReachedRef.current = onEndReached;
    onStartReachedRef.current = onStartReached;
  });
  const loadEnd = () => run("end", onEndReachedRef.current);
  const retryEnd = () => run("end", onEndReachedRef.current, true);
  // Sem `scrollRoot`, o rolador da casca (ou a tela); com ele, o rolador próprio.
  useEdgeTrigger(
    sentinel,
    {
      root: props.scrollRoot,
      margin: aheadMargin(props.loadAhead, "end"),
      enabled: paged && hasMore,
    },
    canLoad,
    count,
    loadEnd,
  );
  useEdgeTrigger(
    startSentinel,
    {
      root: props.scrollRoot,
      margin: aheadMargin(props.loadAhead, "start"),
      enabled: twoWay && hasPrevious,
    },
    twoWay && hasPrevious && !busy,
    count,
    () => run("start", onStartReachedRef.current),
  );

  // O anúncio pela região viva do kit. A carga só fala quando demora (a
  // página rápida fica muda); o erro fala ao aparecer e de novo quando uma
  // nova tentativa termina e ele continua.
  const loadingNow = paged && loadingMore;
  useAnnounceWhenSlow(loadingNow || (twoWay && loadingPrevious), messages.loadingMore);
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
  // O item do topo fica parado quando entram itens acima (só na lista que
  // cresce para cima: na que só cresce para baixo, nada entra acima).
  const [listNode, setListNode] = useState<HTMLElement | null>(null);
  useScrollAnchor(listNode, twoWay, props.scrollRoot);
  // Estável: uma `ref` nova a cada render faria o `setListNode` em laço.
  const listNodeRef = useCallback((node: HTMLElement | null) => {
    listRef.current = node;
    setListNode(node);
  }, []);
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
    twoWay,
    hasMore,
    hasPrevious,
    loadingMore,
    loadingPrevious,
    skeleton: props.loadMoreSkeleton !== false,
    setStartSentinel,
    // Sem itens, o fim não aparece: a lista vazia já diz que não há nada.
    endLabel: count > 0 ? endLabel : false,
    onRetry: retryEnd,
    error: loadMoreError,
    // O `retry` do slot: se o foco está na área do fim, volta ao item novo
    // (ou à lista) quando o botão some.
    retry: () => {
      const area = endRef.current;
      if (area && area.contains(area.ownerDocument.activeElement)) {
        pendingFocus.current = { from: countRef.current, loaded: false };
      }
      retryEnd();
    },
    // O anel de foco do kit no `ul`, quando recebe o foco devolvido.
    listClassName: cn(
      paged && "outline-none focus-visible:focus-outline-inset",
      // A âncora é do kit: a do navegador, junto, corrigiria duas vezes.
      twoWay && "[overflow-anchor:none]",
    ),
    /** O que vai no `ul`/`ol`: `aria-busy` e o alvo do foco devolvido. */
    listProps: {
      "aria-busy": busy || undefined,
      // Recebe o foco quando o "Tentar de novo" some e não há item novo focável.
      tabIndex: paged ? -1 : undefined,
      ref: listNodeRef,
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

// Os avisos de uso inválido da rolagem infinita (regra 5).
function warnEndMisuse(props: ListEndProps, owner: string) {
  if (
    props.onEndReached === undefined &&
    (props.hasMore !== undefined || props.loadingMore !== undefined || props.loadMoreError != null)
  ) {
    warnOnce(
      `${owner}: \`hasMore\`, \`loadingMore\` e \`loadMoreError\` são da rolagem infinita e só valem com \`onEndReached\`; sem ela nada carrega no fim. Passe \`onEndReached\` (a função que carrega a próxima parte).`,
    );
  }
  if (
    props.onStartReached === undefined &&
    (props.hasPrevious !== undefined || props.loadingPrevious !== undefined)
  ) {
    warnOnce(
      `${owner}: \`hasPrevious\` e \`loadingPrevious\` só valem com \`onStartReached\`; sem ela nada carrega no começo. Passe \`onStartReached\` (a função que carrega a parte de antes).`,
    );
  }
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
// A sentinela do começo e o esqueleto da parte de antes (sem área nem slot:
// o erro e o "Carregar mais" são do fim).
export function ListStart({ end, layout }: { end: ListEndState; layout: ListLayout }) {
  if (!end.twoWay) return null;
  return (
    <>
      {end.hasPrevious && <div ref={end.setStartSentinel} aria-hidden className="h-px w-full" />}
      {end.loadingPrevious && end.skeleton && (
        <div aria-hidden data-slot="list-start" className="mb-2">
          <Skeleton preset="list" rows={2} avatar={layout !== "simple"} />
        </div>
      )}
    </>
  );
}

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
  ) : loadingMore && end.skeleton ? (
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
