import type { MotionProps } from "motion/react";

import { EASING, MOTION } from "../foundations/motion";

/**
 * Presença de um item de lista para a lib `motion`, dentro de um
 * `AnimatePresence initial={false}` (a primeira renderização não anima).
 * Entra com fade e 4px de subida (duração base, `--ease-enter`), sai com fade
 * (duração rápida, `--ease-exit`), e com `layout` os vizinhos se reacomodam
 * em vez de saltar.
 *
 * Os tokens são lidos a cada chamada: no movimento reduzido viram 0 e a
 * troca é direta. `layout: false` serve onde o item cresce sozinho (mensagem
 * em stream), para a altura nova não virar animação.
 */
export function listItemPresence({ layout = true }: { layout?: boolean } = {}): MotionProps {
  const enter = { duration: MOTION.base / 1000, ease: EASING.enter };
  return {
    // `position`: o vizinho desliza sem esticar o conteúdo (texto não deforma).
    layout: layout ? "position" : false,
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, transition: { duration: MOTION.fast / 1000, ease: EASING.exit } },
    transition: { ...enter, layout: enter },
  };
}
