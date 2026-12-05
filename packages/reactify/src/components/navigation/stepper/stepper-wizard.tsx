import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { Button } from "../../actions/button/button";
import type { StepConfig, StepperControls, StepperLayout, StepperPart } from "./stepper";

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
  /** `id` do título da etapa atual: dá o nome à região do painel. */
  titleId: string;
  /** O cabeçalho (a lista de etapas), já montado. */
  header: ReactNode;
  className?: string;
  classNames?: ClassNames<StepperPart>;
  rest: ComponentProps<"div">;
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function";
}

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
  titleId,
  header,
  className,
  classNames,
  rest,
}: StepperWizardProps) {
  const [pending, setPending] = useState(false);
  // O ref barra o segundo clique já no mesmo tick, antes de o estado renderizar.
  const busy = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  const panelRef = useRef<HTMLDivElement>(null);
  // A etapa pedida por uma ação da pessoa: quando ela vira a atual, o foco vai
  // ao painel novo. Na montagem e no clique do cabeçalho, o foco fica onde está.
  const focusTarget = useRef<string | null>(null);

  useEffect(() => {
    const target = focusTarget.current;
    focusTarget.current = null;
    if (target === value) panelRef.current?.focus();
  }, [value]);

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
   * não empilha. A recusa da `Promise` sobe como erro do app.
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
      throw error;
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
      if (!onFinish) {
        warnOnce("Stepper: Concluir sem `onFinish` não faz nada. Passe `onFinish` ao Stepper.");
        return;
      }
      guarded(() => onFinish());
    },
    isFirst,
    isLast,
  };

  const panel = steps[currentIndex].panel;
  const vertical = layout === "vertical";
  return (
    // O vertical põe as etapas ao lado do painel quando o contêiner passa de
    // md; abaixo disso, e nos outros layouts, empilha.
    <div {...rest} data-slot="stepper" className={cn(vertical && "@container", className)}>
      <div
        className={cn(
          "flex flex-col gap-5",
          vertical &&
            "@kit-md:grid @kit-md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] @kit-md:gap-8",
        )}
      >
        {header}
        <div className="flex min-w-0 flex-col gap-5">
          <div
            ref={panelRef}
            role="region"
            aria-labelledby={titleId}
            tabIndex={-1}
            data-slot="stepper-panel"
            // Alvo do foco programático, fora da ordem do Tab: sem contorno.
            className={cn(
              "min-w-0 border-t border-border pt-4 outline-none",
              vertical && "@kit-md:border-t-0 @kit-md:pt-0",
              classNames?.panel,
            )}
          >
            {typeof panel === "function" ? panel(controls) : panel}
          </div>
          {actions && (
            <div
              data-slot="stepper-actions"
              className={cn(
                "flex items-center gap-2 border-t border-border pt-4",
                classNames?.actions,
              )}
            >
              {/* Rótulos em texto: o Button carregando mantém o texto no nome. */}
              {!isFirst && (
                <Button
                  variant="outlined"
                  disabled={pending}
                  onClick={controls.back}
                  className="max-sm:flex-1"
                >
                  {labels.back}
                </Button>
              )}
              <Button
                variant="flat"
                color="primary"
                loading={pending}
                onClick={isLast ? controls.finish : controls.next}
                className="ms-auto max-sm:flex-1"
              >
                {isLast ? labels.finish : labels.next}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
