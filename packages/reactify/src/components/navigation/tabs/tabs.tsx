import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Tabs as TabsRoot, TabsContent, TabsList, TabsTrigger } from "../../../primitives/tabs";
import { Button } from "../../actions/button/button";
import { formatCount } from "../../../lib/format";
import { IconSlot } from "../../../lib/icon-slot";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

export interface TabConfig {
  value: string;
  label: string;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (itens, faturas); número tabular. Entra no nome
   * acessível da aba ("Itens, 12").
   */
  count?: number;
  disabled?: boolean;
  /** Painel da aba. Sem ele, a tela mostra o conteúdo por conta própria. */
  content?: ReactNode;
}

export interface TabsProps {
  tabs: ReadonlyArray<TabConfig>;
  /** Controlado. Sem `value`, a primeira aba começa ativa. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** `line` (padrão): fio sob a aba ativa. `pill`: abas em pílula, a ativa preenchida. */
  variant?: "line" | "pill";
  /** As abas dividem a largura toda da lista; com estouro, cada uma volta ao tamanho do rótulo. */
  grow?: boolean;
  /** Nome acessível da lista de abas. */
  label: string;
  /** Classes da raiz (lista e painéis). */
  className?: string;
}

/** Folga de 1px na medida: arredondamento de subpixel não conta como estouro. */
const EDGE_TOLERANCE_PX = 1;
/** Quanto da largura visível cada clique nos botões rola. */
const SCROLL_STEP_RATIO = 0.8;

interface OverflowEdges {
  /** Há abas escondidas antes do início da vista. */
  start: boolean;
  /** Há abas escondidas depois do fim da vista. */
  end: boolean;
}

/**
 * Acompanha se a lista tem abas cortadas em cada ponta: mede ao montar, ao
 * mudar o tamanho da lista ou de uma aba, a cada troca da lista de abas e a
 * cada rolagem.
 */
function useOverflowEdges(element: HTMLElement | null, content: unknown) {
  const [edges, setEdges] = useState<OverflowEdges>({ start: false, end: false });
  const measure = useCallback(() => {
    if (!element) return;
    const start = element.scrollLeft > EDGE_TOLERANCE_PX;
    const end = element.scrollLeft + element.clientWidth < element.scrollWidth - EDGE_TOLERANCE_PX;
    setEdges((current) =>
      current.start === start && current.end === end ? current : { start, end },
    );
  }, [element]);
  useLayoutEffect(() => {
    if (!element) return;
    measure();
    // Observa também cada aba: a largura do conteúdo muda sem a lista mudar
    // de tamanho (contagem que chega depois, fonte que carrega). Aba nova ou
    // removida (`content`) refaz a medida e a lista de observados.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [element, measure, content]);
  return { edges, measure };
}

/**
 * Abas a partir de uma lista de configuração. Com muitas abas ou tela estreita
 * (em qualquer largura, não num breakpoint fixo), a lista rola na horizontal
 * em vez de quebrar ou espremer os rótulos: o gesto de arrastar ou rolar
 * funciona, e botões nas pontas fazem o mesmo, cada um só enquanto há abas
 * escondidas do seu lado. Os botões ficam fora da ordem do Tab: no teclado, as
 * setas percorrem as abas e a ativa entra na vista; o leitor de tela os alcança
 * pelo nome ("Próximas abas"). Trocar de aba traz a ativa para a vista rolando só a
 * lista, sem mover a página enquanto a lista está à vista (fora dela, o
 * `block: "nearest"` rola a página o mínimo para mostrá-la).
 */
export function Tabs({
  tabs,
  value,
  onValueChange,
  variant = "line",
  grow = false,
  label,
  className,
}: TabsProps) {
  const { messages } = useKit();
  const [uncontrolledValue, setUncontrolledValue] = useState(tabs[0]?.value);
  const activeValue = value ?? uncontrolledValue;
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const { edges, measure } = useOverflowEdges(list, tabs);

  // Na montagem a aba ativa fica onde está: rolar ali puxaria a página até as
  // abas. Depois, cada troca (clique, teclado ou `value` de fora) a traz para
  // a vista; `nearest` não rola nada que já esteja visível.
  const previousValue = useRef(activeValue);
  useEffect(() => {
    if (previousValue.current === activeValue) return;
    previousValue.current = activeValue;
    list
      ?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [activeValue, list]);

  const scrollByStep = (direction: 1 | -1) => {
    if (!list) return;
    list.scrollBy({ left: direction * list.clientWidth * SCROLL_STEP_RATIO });
  };

  return (
    <TabsRoot
      value={activeValue}
      onValueChange={(next) => {
        const nextValue = String(next);
        setUncontrolledValue(nextValue);
        onValueChange?.(nextValue);
      }}
      className={className}
    >
      <div className="flex min-w-0 items-center gap-1">
        {edges.start && (
          <ScrollButton label={messages.tabsScrollPrevious} onClick={() => scrollByStep(-1)}>
            <ChevronLeftIcon aria-hidden />
          </ScrollButton>
        )}
        {/* A ponta com abas escondidas esmaece em 24px (`--spacing(6)`), para a
            aba cortada não encostar seca no botão de rolar. O `scroll-px-6`
            acompanha o esmaecimento: a aba trazida para a vista para fora da
            faixa apagada; na primeira e na última não há esmaecimento, e a
            rolagem para no início e no fim exatos. */}
        <TabsList
          ref={setList}
          variant={variant}
          aria-label={label}
          onScroll={measure}
          className={cn(
            "no-scrollbar min-w-0 group-data-horizontal/tabs:h-auto flex-1 justify-start overflow-x-auto overscroll-x-contain scroll-px-6",
            "[--fade-end:0px] [--fade-start:0px] [mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)]",
            edges.start && "[--fade-start:--spacing(6)]",
            edges.end && "[--fade-end:--spacing(6)]",
          )}
        >
          {tabs.map((tab) => {
            const count = tab.count === undefined ? undefined : formatCount(tab.count);
            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                disabled={tab.disabled}
                // Com contagem, o nome diz os dois com pausa ("Itens, 12"): o
                // texto colado do rótulo e do número sairia "Itens12".
                aria-label={
                  count === undefined ? undefined : messages.tabWithCount(tab.label, count)
                }
                className={cn("h-11 px-3 text-ui md:h-9", grow ? "flex-1" : "flex-none")}
              >
                {tab.icon && <IconSlot>{tab.icon}</IconSlot>}
                {tab.label}
                {count !== undefined && (
                  <span className="text-meta tabular-nums text-muted-foreground">{count}</span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
        {edges.end && (
          <ScrollButton label={messages.tabsScrollNext} onClick={() => scrollByStep(1)}>
            <ChevronRightIcon aria-hidden />
          </ScrollButton>
        )}
      </div>
      {tabs.map(
        (tab) =>
          tab.content !== undefined && (
            <TabsContent key={tab.value} value={tab.value}>
              {tab.content}
            </TabsContent>
          ),
      )}
    </TabsRoot>
  );
}

/**
 * Botão de rolar de uma ponta. Fica fora da ordem do Tab: no teclado, as setas
 * já percorrem as abas e a ativa entra na vista; e o botão some ao chegar à
 * ponta, o que derrubaria o foco.
 */
function ScrollButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      variant="text"
      size="icon"
      aria-label={label}
      tabIndex={-1}
      className="shrink-0"
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
