import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
} from "react";

import { MOTION } from "../foundations/motion";
import { FlipGroup } from "./presence-flip";
import {
  initialPresence,
  mergePresence,
  settlePresence,
  type PresenceEntry,
  type PresenceMotion,
  type PresenceState,
} from "./presence-merge";

export type { PresenceState } from "./presence-merge";

interface PresenceItemValue {
  ref: RefCallback<HTMLElement>;
  state: PresenceState;
}

const PresenceItemContext = createContext<PresenceItemValue | null>(null);

// Folga do prazo de segurança além da duração do token: o `animationend` vem
// primeiro; o prazo só cobre o item que não anima (sem a classe, aba oculta).
const SAFETY_MS = 50;

type Settle = (key: string, state: "enter" | "exit") => void;

/**
 * Presença dos itens de uma lista, sem a lib `motion`. Recebe os filhos com
 * `key`; a primeira renderização não anima; o item novo entra com
 * `data-presence="enter"`; o removido fica na tela com `data-presence="exit"`
 * (sem clique nem foco) até o fim da animação dele (`animationend`, com prazo
 * de segurança pela duração do token) e só então sai do DOM; os vizinhos
 * deslizam (FLIP, em `FlipGroup`). Cada item lê a fase por `usePresenceItem`
 * e a aplica no próprio elemento, que leva a classe `motion-presence`. No
 * movimento reduzido (tokens em 0) a troca é direta.
 */
export function PresenceList({
  children,
  mode = "full",
}: {
  children: ReactNode;
  /**
   * `full`: entrada, saída e deslize dos vizinhos. `enter`: só a entrada do
   * item novo (o removido sai na hora e os vizinhos não deslizam). `none`:
   * nada anima; os filhos passam direto.
   */
  mode?: PresenceMode;
}) {
  const [nodes] = useState(() => new Map<string, HTMLElement>());
  const [source, setSource] = useState(children);
  const [entries, setEntries] = useState(() => initialPresence(keyedElements(children)));
  if (source !== children) {
    // Estado derivado dos filhos, calculado na renderização (sem efeito). Sem
    // animação, o estado só acompanha os filhos (a troca de modo começa parada).
    setSource(children);
    setEntries(
      mode === "none"
        ? initialPresence(keyedElements(children))
        : mergePresence(
            entries,
            keyedElements(children),
            mode === "enter" ? readEnterOnly : readMotion,
          ),
    );
  }
  const settle = useCallback<Settle>(
    (key, state) => setEntries((current) => settlePresence(current, key, state)),
    [],
  );
  if (mode === "none") return children;
  // Sem deslize, a assinatura não muda: o `FlipGroup` não mede.
  const signature = mode === "full" ? entries.map((entry) => entry.key).join("\u0000") : "";
  return (
    <FlipGroup nodes={nodes} signature={signature}>
      {entries.map((entry) => (
        <PresenceSlot key={entry.key} entry={entry} nodes={nodes} settle={settle} />
      ))}
    </FlipGroup>
  );
}

function keyedElements(children: ReactNode): ReactElement[] {
  return Children.toArray(children).filter(isValidElement);
}

function readMotion(): PresenceMotion {
  return { enter: MOTION.base > 0, exit: MOTION.fast > 0 };
}

function readEnterOnly(): PresenceMotion {
  return { enter: MOTION.base > 0, exit: false };
}

/** O quanto a `PresenceList` anima: tudo, só a entrada ou nada. */
export type PresenceMode = "full" | "enter" | "none";

function PresenceSlot({
  entry,
  nodes,
  settle,
}: {
  entry: PresenceEntry;
  nodes: Map<string, HTMLElement>;
  settle: Settle;
}) {
  const { key, state, element } = entry;
  const ref = useCallback(
    (node: HTMLElement | null) => {
      if (node) nodes.set(key, node);
      else nodes.delete(key);
    },
    [nodes, key],
  );
  useSettle(key, state, nodes, settle);
  const value = useMemo(() => ({ ref, state }), [ref, state]);
  return <PresenceItemContext value={value}>{element}</PresenceItemContext>;
}

// Fecha a fase no fim da animação do próprio item (a de um filho não conta)
// ou, sem ela, no prazo da duração do token.
function useSettle(
  key: string,
  state: PresenceState,
  nodes: Map<string, HTMLElement>,
  settle: Settle,
) {
  useEffect(() => {
    if (state === undefined) return;
    const node = nodes.get(key);
    const finish = () => settle(key, state);
    const onEnd = (event: AnimationEvent) => {
      if (event.target === node) finish();
    };
    node?.addEventListener("animationend", onEnd);
    const duration = state === "enter" ? MOTION.base : MOTION.fast;
    const timer = setTimeout(finish, duration + SAFETY_MS);
    return () => {
      node?.removeEventListener("animationend", onEnd);
      clearTimeout(timer);
    };
  }, [key, state, nodes, settle]);
}

/** Props de presença para o elemento do item: espalhe no `li`. */
export interface PresenceItemProps {
  ref: RefCallback<HTMLElement>;
  "data-presence": PresenceState;
  inert: true | undefined;
}

/**
 * A fase do item dentro de uma `PresenceList`, pronta para o elemento: `ref`
 * (junta a do item, se houver), `data-presence` e `inert` na saída. Fora de
 * uma `PresenceList` o item não anima: só a `ref` passa adiante.
 */
export function usePresenceItem(ref?: Ref<HTMLElement>): PresenceItemProps {
  const presence = useContext(PresenceItemContext);
  const presenceRef = presence?.ref;
  const merged = useCallback(
    (node: HTMLElement | null) => {
      presenceRef?.(node);
      assignRef(ref, node);
    },
    [presenceRef, ref],
  );
  const state = presence?.state;
  return { ref: merged, "data-presence": state, inert: state === "exit" || undefined };
}

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}
