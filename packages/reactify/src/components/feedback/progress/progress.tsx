import {
  Progress as ProgressPrimitive,
  ProgressLabel,
  ProgressValue,
} from "../../../primitives/progress";
import { cn } from "../../../lib/utils";

export interface ProgressProps {
  /** O que está andando ("Importando arquivos"); é o nome acessível. */
  label: string;
  /**
   * 0 a 100. `null` = indeterminado (não sabemos quanto falta): um traço
   * percorre a barra; no movimento reduzido, a barra fica cheia e esmaecida,
   * parada.
   */
  value: number | null;
  /** Mostra a porcentagem ao lado do rótulo. */
  showValue?: boolean;
  /**
   * Rótulo só para leitor de tela, quando o lugar da barra já diz o que
   * carrega (a barra sob o cabeçalho da `DataTable`).
   */
  hideLabel?: boolean;
  className?: string;
}

/**
 * Barra de progresso com rótulo: visível, ou só para leitor de tela com
 * `hideLabel`. O traço usa a cor `primary`.
 */
export function Progress({
  label,
  value,
  showValue = true,
  hideLabel = false,
  className,
}: ProgressProps) {
  return (
    <ProgressPrimitive value={value} className={className}>
      <ProgressLabel className={cn("text-ui", hideLabel && "sr-only")}>{label}</ProgressLabel>
      {showValue && !hideLabel && value !== null && <ProgressValue className="text-ui" />}
    </ProgressPrimitive>
  );
}
