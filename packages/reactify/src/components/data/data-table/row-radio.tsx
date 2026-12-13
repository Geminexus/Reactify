import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import {
  radioDotClassName,
  radioIndicatorClassName,
  radioItemClassName,
} from "../../../primitives/radio-group";

// O radio da seleção única da `DataTable`. Uso interno da tabela.

/**
 * Um radio por linha, com o visual do `RadioGroupItem`. Não é um
 * `RadioGroup`: o grupo do Base UI pede um contêiner único, que não cabe
 * entre `<tr>`, e o radio nativo não desmarca no clique nem deveria andar por
 * setas aqui. Clicar no marcado desmarca (a seleção única aceita nenhuma).
 * Fica fora do Tab: a linha focada marca com Espaço.
 */
export function RowRadio({
  checked,
  label,
  onToggle,
  disabled,
}: {
  checked: boolean;
  /** Nome da linha, para o nome acessível. */
  label: string;
  onToggle: () => void;
  /** Linha travada (`isSelectable`). */
  disabled?: boolean;
}) {
  const { messages } = useKit();
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={messages.selectRow(label)}
      data-checked={checked ? "" : undefined}
      disabled={disabled}
      // Fora do Tab: pelo teclado, quem marca é a linha (Espaço).
      tabIndex={-1}
      // No cartão (celular), a área de toque chega a 44px (16 + 2 × 14).
      className={cn(radioItemClassName, "table-card:after:-inset-3.5")}
      onClick={onToggle}
    >
      {checked && (
        <span data-slot="radio-group-indicator" className={radioIndicatorClassName}>
          <span data-slot="radio-group-dot" className={radioDotClassName} />
        </span>
      )}
    </button>
  );
}
