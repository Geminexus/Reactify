import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MutableRefObject,
  type ReactNode,
} from "react";

import { cn } from "../../../lib/utils";
import { mergeSlotProps, type ClassNames, type SlotProps } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { isThenable } from "../../../lib/is-thenable";
import { useVisited } from "../../../hooks/use-visited";
import { Button } from "../../actions/button/button";
import type {
  StepConfig,
  StepperButtonSlotProps,
  StepperControls,
  StepperLayout,
  StepperPart,
  StepperSlotProps,
} from "./stepper";
import { stepperRootClass } from "./stepper-parts";

interface StepperWizardProps {
  steps: ReadonlyArray<StepConfig>;
  value: string;
  setValue: (id: string) => void;
  currentIndex: number;
  canAdvance?: (id: string) => boolean | Promise<boolean>;
  onFinish?: () => void | Promise<unknown>;
  actions: boolean;
  labels: { back: string; next: string; finish: string };
  layout: StepperLayout;
  keepMounted: boolean | "visited";
  /** `id` do título de cada etapa: dá o nome à região do painel dela. */
  titleId: (index: number) => string;
  /**
   * A etapa pedida por uma ação da pessoa: quando ela vira a atual, o foco vai
   * ao painel novo. Mora no Stepper, que a zera no clique do cabeçalho (a troca
   * recusada pelo pai controlado não deixa o foco armado).
   */
  focusTarget: MutableRefObject<string | null>;
  /** O cabeçalho (a lista de etapas), já montado. */
  header: ReactNode;
  className?: string;
  classNames?: ClassNames<StepperPart>;
  /** Os botões do assistente: `back`, `next` e `finish`. */
  slotProps?: SlotProps<StepperSlotProps>;
  rest: ComponentProps<"div">;
}

const missingFinish =
  "Stepper: assistente com a linha de ações e sem `onFinish`: o Concluir da última etapa não faz nada. Passe `onFinish`, ou `actions={false}` com o painel conduzindo.";

/** Índice da etapa habilitada mais perto de `from`, para frente (`1`) ou para trás (`-1`); `-1` se não há. */
function enabledFrom(steps: ReadonlyArray<StepConfig>, from: number, direction: 1 | -1): number {
  for (let index = from + direction; index >= 0 && index < steps.length; index += direction) {
    if (!steps[index].disabled) return index;
  }
  return -1;
}

/**
 * O modo assistente do Stepper (interno): o cabeçalho, o painel da etapa atual
 * e a linha de ações (Voltar, Continuar e, na última etapa, Concluir).
 */
export function StepperWizard({
  steps,
  value,
  setValue,
  currentIndex,
  canAdvance,
  onFinish,
  actions,
  labels,
  layout,
  keepMounted,
  titleId,
  focusTarget,
  header,
  className,
  classNames,
  slotProps,
  rest,
}: StepperWizardProps) {
  const [pending, setPending] = useState(false);
  // O ref barra o segundo clique já no mesmo tick, antes de o estado renderizar.
  const busy = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  const panelRef = useRef<HTMLDivElement>(null);
  const visited = useVisited(value);

  useEffect(() => {
    const target = focusTarget.current;
    focusTarget.current = null;
    if (target === value) panelRef.current?.focus();
  }, [value, focusTarget]);

  // O Concluir da linha de ações sem `onFinish` não teria o que fazer.
  if (actions && !onFinish) warnOnce(missingFinish);

  const previous = enabledFrom(steps, currentIndex, -1);
  const following = enabledFrom(steps, currentIndex, 1);
  const isFirst = previous === -1;
  const isLast = following === -1;

  const move = (id: string) => {
    focusTarget.current = id;
    setValue(id);
  };

  /**
   * Valida a etapa atual com `canAdvance` e segue com `then`. Se algo devolve
   * `Promise`, o botão carrega até ela assentar; enquanto isso, outro pedido
   * não empilha. A recusa da `Promise` é capturada: o botão volta ao normal, a
   * etapa não troca e, em dev, o erro vai ao `console.error`. Mostrar o erro à
   * pessoa é do app (um toast, por exemplo).
   */
  const guarded = (then: (from: string) => unknown) => {
    if (busy.current) return;
    const from = value;
    const verdict = canAdvance ? canAdvance(from) : true;
    // Assentou numa etapa que a pessoa já deixou (pelo cabeçalho): não age.
    const proceed = (ok: unknown) => (ok && valueRef.current === from ? then(from) : undefined);
    const result = isThenable(verdict) ? verdict.then(proceed) : proceed(verdict);
    if (!isThenable(result)) return;
    busy.current = true;
    setPending(true);
    const settle = () => {
      busy.current = false;
      setPending(false);
    };
    result.then(settle, (error: unknown) => {
      settle();
      // Capturada, a recusa não vira rejeição não tratada; o aviso fica em dev.
      if (process.env.NODE_ENV !== "production") console.error(error);
    });
  };

  const controls: StepperControls = {
    next: () =>
      guarded((from) => {
        const target = enabledFrom(
          steps,
          steps.findIndex((step) => step.id === from),
          1,
        );
        if (target !== -1) move(steps[target].id);
      }),
    back: () => {
      if (!busy.current && previous !== -1) move(steps[previous].id);
    },
    goTo: (id) => {
      const target = steps.find((step) => step.id === id);
      if (!target || target.disabled) {
        warnOnce(
          `Stepper: \`goTo("${id}")\` não trocou de etapa: a etapa "${id}" ${target ? "está desabilitada" : "não existe"}. Passe o \`id\` de uma etapa habilitada.`,
        );
        return;
      }
      if (!busy.current) move(id);
    },
    finish: () => {
      if (onFinish) guarded(() => onFinish());
      else warnOnce(missingFinish);
    },
    isFirst,
    isLast,
  };

  const vertical = layout === "vertical";
  return (
    // O vertical põe as etapas ao lado do painel quando a raiz passa de
    // md; abaixo disso, e nos outros layouts, empilha.
    <div
      {...rest}
      data-slot="stepper"
      className={cn(stepperRootClass, vertical && "@container", className)}
    >
      <div
        className={cn(
          "flex flex-col gap-5",
          vertical &&
            "@kit-md:grid @kit-md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] @kit-md:gap-8",
        )}
      >
        {header}
        <div className="flex min-w-0 flex-col gap-5">
          {steps.map((step, index) => {
            const current = index === currentIndex;
            const mounted =
              current || (keepMounted === "visited" ? visited.has(step.id) : keepMounted);
            if (!mounted) return null;
            // Os painéis guardados ficam `hidden`: fora da tela e da árvore
            // acessível, com o estado (campo digitado, rolagem) preservado.
            return (
              <div
                key={step.id}
                ref={current ? panelRef : undefined}
                role="region"
                aria-labelledby={titleId(index)}
                tabIndex={-1}
                hidden={!current}
                data-slot="stepper-panel"
                // Alvo do foco programático, fora da ordem do Tab: sem contorno.
                className={cn(
                  "min-w-0 border-t border-border pt-4 outline-none",
                  vertical && "@kit-md:border-t-0 @kit-md:pt-0",
                  classNames?.panel,
                )}
              >
                {typeof step.panel === "function" ? step.panel(controls) : step.panel}
              </div>
            );
          })}
          {actions && (
            <WizardActions
              controls={controls}
              pending={pending}
              labels={labels}
              className={classNames?.actions}
              slotProps={slotProps}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/** A linha de ações: Voltar (fora da primeira etapa) e Continuar, que vira Concluir na última. */
function WizardActions({
  controls,
  pending,
  labels,
  className,
  slotProps,
}: {
  controls: StepperControls;
  pending: boolean;
  labels: StepperWizardProps["labels"];
  className?: string;
  slotProps?: StepperWizardProps["slotProps"];
}) {
  const back = mergeSlotProps<StepperButtonSlotProps>(
    { variant: "outlined", className: "max-sm:flex-1" },
    slotProps?.back,
  );
  const next = mergeSlotProps<StepperButtonSlotProps>(
    { variant: "flat", color: "primary", className: "ms-auto max-sm:flex-1" },
    slotProps?.next,
    controls.isLast ? slotProps?.finish : undefined,
  );
  return (
    <div
      data-slot="stepper-actions"
      className={cn("flex items-center gap-2 border-t border-border pt-4", className)}
    >
      {/* Rótulos em texto: o Button carregando mantém o texto no nome. */}
      {!controls.isFirst && (
        <Button {...back} disabled={pending} onClick={controls.back}>
          {labels.back}
        </Button>
      )}
      <Button
        {...next}
        loading={pending}
        onClick={controls.isLast ? controls.finish : controls.next}
      >
        {controls.isLast ? labels.finish : labels.next}
      </Button>
    </div>
  );
}
