import { notify } from "../../core/notify/notify";

// Os avisos do módulo de músicas.

/** O sistema de código padrão mudou; "Desfazer" volta ao anterior. */
export function notifyCodeSystemChanged(label: string, undo: () => void): void {
  // O id fixo faz a troca seguida substituir o aviso, em vez de empilhar.
  notify({
    id: "code-system-changed",
    title: `Códigos em ${label}`,
    description: "A lista, o ranking e a busca já mostram os códigos desse sistema.",
    tone: "success",
    undo,
  });
}
