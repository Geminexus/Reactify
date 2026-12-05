// Interno (fora do `src/index.ts`): o host do `confirm()` troca o pedido
// dentro da mesma caixa aberta, sem remontá-la (remontar perderia o lugar dela
// na pilha de diálogos e o foco de volta). A cada pedido novo ele muda este
// número, e a `Confirmation` zera o carregando e o erro do pedido anterior.
import { createContext } from "react";

export const ConfirmationSession = createContext(0);
