import { useCallback, useState, type ComponentPropsWithRef, type ReactNode } from "react";

import { assignRef } from "../../../lib/assign-ref";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import type { NumberFormat } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useCountUp } from "../../../lib/use-count-up";
import { useFormat } from "../../../lib/use-format";
import { useInView } from "../../../lib/use-in-view";
import { cn } from "../../../lib/utils";

/**
 * As partes do `CountUp` que aceitam classe em `classNames`: `value` (o
 * número), `prefix` e `suffix`. A raiz é o `className`.
 */
export const countUpParts = ["value", "prefix", "suffix"] as const;
export type CountUpPart = (typeof countUpParts)[number];

/** Os atributos `data-*` estáveis do `CountUp`. */
export const countUpStates = [
  {
    part: "root",
    attr: "data-counting",
    when: "O número está no meio da contagem (ou esperando entrar na tela).",
  },
] as const satisfies readonly StateAttribute<CountUpPart | "root">[];

export interface CountUpProps
  extends Omit<ComponentPropsWithRef<"span">, "children" | "prefix" | "className">, KitCommonProps {
  /** O número de chegada. */
  value: number;
  /** De onde a contagem parte. Padrão: `0`. */
  from?: number | undefined;
  /**
   * O formato do número (`integer`, `decimal`, `percent`, `currency`,
   * `duration`, `compact`), no `locale` e na `currency` do `KitProvider`.
   * Padrão: `"integer"`.
   */
  format?: NumberFormat | undefined;
  /** As casas fixas do `decimal` e do `percent`. */
  fractionDigits?: number | undefined;
  /** A moeda (código ISO 4217) do `format="currency"`, quando não é a do `KitProvider`. */
  currency?: string | undefined;
  /** O que vem antes do número, colado nele ("+", "~", um ícone). */
  prefix?: ReactNode;
  /** O que vem depois do número, colado nele ("+", "%", "/mês"). */
  suffix?: ReactNode;
  /** Quanto a contagem leva, em ms. Padrão: 400. */
  duration?: number | undefined;
  /**
   * `false` mostra o valor pronto, sem contar. No movimento reduzido do
   * sistema o valor também aparece pronto. Padrão: `true`.
   */
  animate?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`countUpParts`). */
  classNames?: ClassNames<CountUpPart> | undefined;
}

/**
 * O número que conta até o valor quando entra na tela: "12.480 pedidos
 * entregues", "98% de entregas no prazo", a prova social de uma página de
 * apresentação. Conta uma vez, a partir do `from`, e a cada mudança do
 * `value` conta de onde estava. É texto em linha: herda a fonte, o tamanho e
 * a cor de onde está.
 *
 * A largura é a do valor final desde o primeiro desenho (nada em volta se
 * mexe), e o leitor de tela lê só o valor final. Sem JavaScript, o número à
 * vista fica no `from`.
 *
 * Para o indicador de um painel, com rótulo e variação, use a `Metric`
 * (`animate`); para o número em código próprio, o `useCountUp`.
 *
 * @example
 * <CountUp value={12480} />
 */
export function CountUp(props: CountUpProps) {
  const {
    value,
    from = 0,
    format = "integer",
    fractionDigits,
    currency,
    prefix,
    suffix,
    duration,
    animate = true,
    className,
    classNames,
    ref,
    ...rest
  } = useKitDefaults("CountUp", props);
  const { formatNumber } = useFormat();
  const [element, setElement] = useState<HTMLSpanElement | null>(null);
  // Estável: uma função nova a cada desenho religaria o `ref` sem parar.
  const setRoot = useCallback(
    (node: HTMLSpanElement | null) => {
      setElement(node);
      assignRef(ref, node);
    },
    [ref],
  );
  const finite = Number.isFinite(value);
  if (process.env.NODE_ENV !== "production" && !finite) {
    console.error(`CountUp: \`value\` não é um número finito (recebeu ${String(value)}).`);
  }
  const target = finite ? value : 0;
  const seen = useInView(element, { once: true, enabled: animate });
  const counted = useCountUp(target, { from, duration, enabled: animate, paused: !seen });
  // Omitir a chave: `currency: undefined` apagaria a moeda do provider.
  const options = {
    ...(fractionDigits === undefined ? {} : { fractionDigits }),
    ...(currency === undefined ? {} : { currency }),
  };
  const finalText = formatNumber(format, target, options);
  const shownText = formatNumber(format, counted, options);
  const counting = animate && shownText !== finalText;

  return (
    <span
      {...rest}
      ref={setRoot}
      data-slot="count-up"
      data-counting={counting || undefined}
      // Em linha de verdade (sem flex): o espaço do prefixo e do sufixo conta.
      className={cn("whitespace-nowrap tabular-nums", className)}
    >
      {hasContent(prefix) && (
        <span data-slot="count-up-prefix" className={classNames?.prefix}>
          {prefix}
        </span>
      )}
      <span data-slot="count-up-value" className={cn("inline-grid", classNames?.value)}>
        {/* O valor final guarda a largura e é o que o leitor de tela lê; o
            número que corre fica por cima, fora da leitura. */}
        <span className={cn("col-start-1 row-start-1", counting && "text-transparent")}>
          {finalText}
        </span>
        {counting && (
          <span
            aria-hidden
            className={cn(
              "col-start-1 row-start-1 select-none",
              // O número encosta no vizinho colado nele: no sufixo, ou no prefixo.
              hasContent(suffix) ? "justify-self-end" : hasContent(prefix) && "justify-self-start",
            )}
          >
            {shownText}
          </span>
        )}
      </span>
      {hasContent(suffix) && (
        <span data-slot="count-up-suffix" className={classNames?.suffix}>
          {suffix}
        </span>
      )}
    </span>
  );
}
