import { useCallback, useState, type ReactNode } from "react";

import {
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type Slots,
} from "../../../lib/customization";
import { readQuery } from "../../../lib/display-store";
import { warnOnce } from "../../../lib/dev-warning";
import type { HapticPattern } from "../../../lib/haptics";
import { useHaptic } from "../../../lib/use-haptic";
import { cn } from "../../../lib/utils";
import type { PressedLook } from "./button-parts";
import type { ButtonClassState } from "./button";

/*
 * O retorno do `Button` a cada disparo (`feedback`): a vibração, o atributo
 * `data-feedback` na raiz, o invólucro do conteúdo que remonta (a parte
 * `feedbackContent`) e a camada de efeito (`slots.feedbackEffect`).
 */

/**
 * O retorno tátil e visual do `Button` (`feedback`). Cru de propósito: o kit
 * dispara e marca; a animação é do app, pelo `data-feedback`, pela parte
 * `feedbackContent` ou pelo `slots.feedbackEffect`, salvo o `animation: "pop"`.
 */
export interface ButtonFeedback {
  /**
   * Quando dispara. `"press"`: a cada clique (ou Enter e Espaço).
   * `"activate"`: só no clique que marca a alternância (`aria-pressed` de
   * `false` a `true`), o caso do favoritar; desmarcar não dispara. Mudar
   * `pressed` por fora (dados que chegaram) e montar já marcado nunca
   * disparam: só o gesto da pessoa. Padrão: `"activate"` no botão de
   * alternância (`pressed`, `defaultPressed` ou `onPressedChange`) e
   * `"press"` fora dele.
   */
  on?: "press" | "activate";
  /**
   * A vibração de cada disparo (`haptic`): um nome (`"tap"`, `"double"`,
   * `"triple"`, `"long"` ou um do `KitDefaults.Haptics`) ou a série crua
   * (`20`, `[30, 40, 30]`). Ausente ou `false`: não vibra.
   */
  haptic?: HapticPattern | false;
  /**
   * A animação do kit no conteúdo a cada disparo. `"pop"`: o conteúdo cresce
   * a 1,25 e volta, como uma mola (`motion-activate-pop`, na duração lenta);
   * com movimento reduzido, não anima. Ausente ou `false`: nenhuma (anime
   * pelo `data-feedback`).
   */
  animation?: "pop" | false;
}

/** O que o `slots.feedbackEffect` recebe a cada disparo. */
export interface ButtonFeedbackEffectVars {
  /** O número do disparo, a partir de 1; muda a cada disparo (o efeito remonta). */
  activation: number;
  /** O estado da alternância depois do disparo; `false` fora dela. */
  pressed: boolean;
  /**
   * A pessoa pediu movimento reduzido (`prefers-reduced-motion: reduce`),
   * lido no disparo. O efeito decide: um estado final parado, ou nada.
   */
  reducedMotion: boolean;
  /** Tira o efeito deste disparo (no fim da animação dele). Sem chamar, fica até o próximo. */
  done: () => void;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

interface FeedbackState {
  activation: number;
  reducedMotion: boolean;
  /** O disparo cujo efeito já chamou o `done`. */
  doneAt: number;
}

/** O que o `Button` usa do retorno: o clique e o que ele desenha. */
export interface ButtonFeedbackRender {
  /**
   * O clique que não teve `preventDefault`: alterna (`look.flip`) e dispara
   * o retorno quando é a vez (todo clique no `press`; o que marca no `activate`).
   */
  press: () => void;
  /** O `data-feedback` da raiz: ausente até o primeiro disparo, depois `odd` e `even` alternados. */
  rootValue: "odd" | "even" | undefined;
  /** O conteúdo no invólucro que remonta a cada disparo (sem `feedback`, como veio). */
  wrap: (content: ReactNode) => ReactNode;
  /** A camada de efeito do disparo atual, ou nada. */
  effect: ReactNode;
}

/**
 * O retorno do `Button`. Sem `feedback`, não desenha nada a mais nem vibra.
 * O invólucro do conteúdo e o efeito ganham a `key` do disparo: remontam a
 * cada um, e a animação deles recomeça do zero sem remontar o `<button>` (o
 * foco fica).
 */
export function useButtonFeedback(input: {
  feedback: ButtonFeedback | undefined;
  look: PressedLook;
  slots: Slots<{ feedbackEffect: ButtonFeedbackEffectVars }> | undefined;
  classNames: ClassNames<"feedbackContent" | "feedbackEffect", ButtonClassState> | undefined;
  state: ButtonClassState;
}): ButtonFeedbackRender {
  const { feedback, look, classNames } = input;
  const { toggle, pressed } = look;
  const vibrate = useHaptic();
  const [state, setState] = useState<FeedbackState>({
    activation: 0,
    reducedMotion: false,
    doneAt: 0,
  });
  const on = feedback?.on ?? (toggle ? "activate" : "press");
  if (feedback && on === "activate" && !toggle) {
    warnOnce(
      'Button.feedback: `on: "activate"` só dispara no botão de alternância (`pressed`, `defaultPressed` ou `onPressedChange`); fora dele, use `on: "press"`.',
    );
  }
  const press = () => {
    // Lido antes da troca: o clique marca quando a alternância estava desmarcada.
    const turningOn = toggle && !pressed;
    look.flip();
    if (!feedback || (on === "activate" && !turningOn)) return;
    if (feedback.haptic !== undefined && feedback.haptic !== false) vibrate(feedback.haptic);
    const reducedMotion = readQuery(reducedMotionQuery) === true;
    setState((current) => ({ ...current, activation: current.activation + 1, reducedMotion }));
  };
  const { activation } = state;
  const done = useCallback(
    () => setState((current) => ({ ...current, doneAt: activation })),
    [activation],
  );
  if (!feedback) return { press, rootValue: undefined, wrap: (content) => content, effect: null };
  const pop = activation > 0 && feedback.animation === "pop";
  const wrap = (content: ReactNode) => (
    <span
      key={`content-${activation}`}
      data-slot="button-feedback-content"
      data-feedback={activation > 0 || undefined}
      className={cn(
        // Segue o layout da raiz: ocupa a largura dela e herda o alinhamento e
        // o espaço, então `justify-between` (ou um `items-*`) dado ao botão
        // vale para o conteúdo como sem `feedback`. Centralizado, nada muda.
        "inline-flex min-w-0 flex-1 gap-[inherit] [align-items:inherit] [justify-content:inherit]",
        pop && "motion-activate-pop",
        resolvePartClass(classNames?.feedbackContent, input.state),
      )}
    >
      {content}
    </span>
  );
  const vars = { activation, pressed, reducedMotion: state.reducedMotion, done };
  const node =
    activation > 0 && state.doneAt !== activation
      ? renderSlot(input.slots?.feedbackEffect, vars, () => null)
      : null;
  const effect =
    node === null || node === undefined || node === false ? null : (
      <span
        key={`effect-${activation}`}
        data-slot="button-feedback-effect"
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0",
          resolvePartClass(classNames?.feedbackEffect, input.state),
        )}
      >
        {node}
      </span>
    );
  return {
    press,
    rootValue: activation === 0 ? undefined : activation % 2 ? "odd" : "even",
    wrap,
    effect,
  };
}
