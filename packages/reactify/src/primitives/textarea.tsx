// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/textarea.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Ajuste por classe: o raio
// dos campos do kit e o contorno de foco rente à moldura.
import { withClasses } from "../lib/with-classes";
import { Textarea as ShadcnTextarea } from "../vendor/shadcn/textarea";

/**
 * Primitivo: o `<textarea>` com a moldura dos campos. Num formulário, prefira
 * o campo `textarea` do FormBuilder (`components/form/fields/textarea-field`),
 * com contador, "Limpar" e erro; use o primitivo para um controle solto.
 */
export const Textarea = withClasses(ShadcnTextarea, "rounded-sm focus-visible:focus-outline-flush");
