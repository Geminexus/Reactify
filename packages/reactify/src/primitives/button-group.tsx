// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/button-group.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { ButtonGroup as ShadcnButtonGroup } from "../vendor/shadcn/button-group";

/**
 * Primitivo: botões encostados numa peça só (`role="group"`), com
 * `ButtonGroupSeparator` e `ButtonGroupText`. Para as ações de uma tela,
 * prefira a `ActionBar` (`components/actions/action-bar`), que recolhe no
 * celular; use o primitivo para controles segmentados (zoom, alinhamento).
 */
export const ButtonGroup = ShadcnButtonGroup;

export {
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from "../vendor/shadcn/button-group";
