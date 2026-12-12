import { Component, type ReactNode } from "react";

import { EASING, MOTION } from "../foundations/motion";

type Point = { x: number; y: number };
type Positions = Map<string, Point>;

interface FlipGroupProps {
  /** Os nós dos itens, por chave (mantidos pelas refs dos itens). */
  nodes: Map<string, HTMLElement>;
  /** As chaves na ordem desenhada: só quando ela muda os itens se mexem. */
  signature: string;
  children: ReactNode;
}

// A animação de deslize em curso de cada nó: a próxima mudança a cancela antes
// de medir, para a posição final ser a do layout, sem o deslocamento.
const running = new WeakMap<HTMLElement, Animation>();

/**
 * FLIP dos vizinhos: mede a posição de cada item antes da mudança chegar ao
 * DOM (`getSnapshotBeforeUpdate`, a única fase que vê o layout antigo), mede
 * de novo depois e anima a diferença com `translate` pela Web Animations API,
 * na duração base e na curva de entrada. A posição é relativa ao contêiner
 * da lista (com a rolagem dele), nunca à viewport: rolar a página não vira
 * animação. No movimento reduzido (duração 0) nem mede.
 */
export class FlipGroup extends Component<FlipGroupProps, object, Positions | null> {
  getSnapshotBeforeUpdate(previous: FlipGroupProps): Positions | null {
    if (previous.signature === this.props.signature || MOTION.base === 0) return null;
    return measure(this.props.nodes);
  }

  componentDidUpdate(_props: FlipGroupProps, _state: object, before: Positions | null) {
    if (before) slide(this.props.nodes, before);
  }

  render() {
    return this.props.children;
  }
}

function measure(nodes: Map<string, HTMLElement>): Positions {
  const positions: Positions = new Map();
  nodes.forEach((node, key) => {
    const point = position(node);
    if (point) positions.set(key, point);
  });
  return positions;
}

// A posição do item dentro do contêiner: a diferença entre os dois retângulos
// não muda com a rolagem da página, e a rolagem do próprio contêiner entra na
// conta.
function position(node: HTMLElement): Point | null {
  const parent = node.parentElement;
  if (!parent || !node.isConnected) return null;
  const item = node.getBoundingClientRect();
  const box = parent.getBoundingClientRect();
  return { x: item.left - box.left + parent.scrollLeft, y: item.top - box.top + parent.scrollTop };
}

function slide(nodes: Map<string, HTMLElement>, before: Positions) {
  const moved = [...nodes].filter(([key]) => before.has(key));
  // Cancela tudo antes de medir: um deslize em curso não entra na posição nova.
  for (const [, node] of moved) running.get(node)?.cancel();
  const timing = { duration: MOTION.base, easing: `cubic-bezier(${EASING.enter.join(", ")})` };
  for (const [key, node] of moved) {
    const from = before.get(key);
    const to = position(node);
    if (!from || !to || typeof node.animate !== "function") continue;
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    running.set(
      node,
      node.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], timing),
    );
  }
}
