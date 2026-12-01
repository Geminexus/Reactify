import {
  Progress as ProgressPrimitive,
  ProgressLabel,
  ProgressValue,
} from "../../../primitives/progress";

export interface ProgressProps {
  /** O que está andando ("Importando arquivos"); é o nome acessível. */
  label: string;
  /** 0 a 100. `null` = indeterminado (não sabemos quanto falta). */
  value: number | null;
  /** Mostra a porcentagem ao lado do rótulo. */
  showValue?: boolean;
  className?: string;
}

/** Barra de progresso com rótulo; "em andamento" usa o azul de `state-progress`. */
export function Progress({ label, value, showValue = true, className }: ProgressProps) {
  return (
    <ProgressPrimitive value={value} className={className}>
      <ProgressLabel className="text-ui">{label}</ProgressLabel>
      {showValue && value !== null && <ProgressValue className="text-ui" />}
    </ProgressPrimitive>
  );
}
