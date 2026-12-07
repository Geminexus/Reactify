// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/input.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Ajuste por classe: o raio dos
// campos do kit e o contorno de foco rente à moldura.
import { withClasses } from "../lib/with-classes";
import { Input as ShadcnInput } from "../vendor/shadcn/input";

/**
 * Primitivo: o `<input>` com a moldura dos campos. Num formulário, prefira o
 * campo `text` do FormBuilder (`components/form/fields/text-field`), com
 * rótulo, ajuda, erro, máscara e densidade; use o primitivo para um controle
 * solto (busca numa barra, edição em linha).
 */
export const Input = withClasses(ShadcnInput, "rounded-sm focus-visible:focus-outline-flush");
